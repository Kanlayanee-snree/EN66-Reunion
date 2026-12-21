"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { encounterReply, questionLeadIn, reactionDurationMs, sceneIntroBeats, responseDialogue, scenarioReply, shouldShowReaction, type StoryBeat } from "./story-dialogue";
import { CinematicBeatPlayer } from "./cinematic-beat-player";
import { PartyInteraction, DressCodeControls, ArtistLineup, EnergyTickets, EnergyStationControls, CombinedBudgetPlanner } from "./party-interactions";
import { CombinedSchedulePlanner, CombinedTravelPlanner, PartyDesignerStudio } from "./party-designer-studio";
import { ThemeControls } from "./theme-controls";
import { AreaHighlightMap, VenuePlanner } from "./venue-planner";
import { CateringFormatPreview, FoodMenuControls, FoodPlate } from "./food-plate";
import { resolveTravelVisual, resolveVenueEnvironment, TravelEnvironment, VenueEnvironment, VenuePreviewShowcase } from "./travel-scene";
import { needsPausedRecovery, PlaybackSpeedOverlay, PlaybackToggleButton, PreviousAnswerButton } from "./playback-controls";
import { SpeechBubble } from "./speech-bubble";
import { ThaiText } from "./thai-text";
import { GameMusicToggle } from "./game-music";
import { genrePreviewTrack } from "./game-soundtrack";
import { ConcertEnvironment } from "./concert-environment";
import { BudgetDesk } from "./budget-desk";
import { FarewellGallery } from "./farewell-gallery";
import { ClosingStageVisual, PartnerStageVisual } from "./optional-scene-visuals";
import { BeverageCounter } from "./beverage-counter";
import { ExplorationMap } from "./exploration-map";
import { PlanningNotification } from "./planning-notification";
import { CalendarSummaryVisual } from "./planning-board";
import { DreamPoster } from "./dream-poster";
import { PostgameHub } from "./postgame-hub";
import { sceneCompositionConfig, SceneStage, sceneTheme, type SceneVisualState } from "./scene-stage";
import { beginReplay, collectPhoto, collectRun, initialSession } from "./session";
import { AvatarRenderer, type BearPose } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import type { PlayerSession } from "../registration/registration";
import { createOperationKey, localPlayer, PlayerApiError, type AcceptedResult, type LocalRun, type StoryCheckpoint } from "../registration/player-api";
import { encodeStory } from "../contracts/story-encoding";
import { validateStory } from "../contracts/story";
import type { ScoringV21Result, ScoringV22Result, ScoringV23Result } from "./persona-scoring-v2";
import type { PublicPopularityResponse } from "../server/popularity";
import { speakerToNpcId, type NpcId } from "./npc-sprites";
import { activeQuestions, answerQuestion, behavioralScenarios, budgetValid, chooseEncounters, chooseRelationship, displaySceneOf, shouldOfferEncounter, initialDream, questions, relationshipOptions, sceneClock, sceneNames, recordEncounter, recordScenario, visitZone, chooseZoneAction, toggleSelection, exclusiveOptions, farewellCallback, priorityCallback, entranceCallback, partnerCallback, reopenAnswer, canAutoContinue, deriveEnding, deriveMission, deriveResult, nextDisplayQuestion, replayQuestion, startReplay, generatePlaythroughSeed, updatePlanningAnswer, zoneFriendCallback, deriveFriendships, deriveFriendArc, deriveEncounterConsequence, zoneFriends, type DreamState, type ScoringV24Result, type ScoringV25Result, type ScoringV26Result, type ScoringV27Result, type ZoneFriend } from "./dream";
import { createPacer, type Speed } from "./pacing";
import { OPTION_DISPLAY_LABELS } from "./option-labels";
import { buildScenePreloadUrls, preloadAssets } from "../shared/asset-preload";
import "../shared/en66-theme.css";
import "./dream.css";

const labels:Record<string,string> = {...OPTION_DISPLAY_LABELS,"300":"ไม่เกิน 300 บาท","500":"301–500 บาท","700":"501–700 บาท","1000":"701–1,000 บาท","1500":"1,001–1,500 บาท","2000":"1,501–2,000 บาท","2001+":"มากกว่า 2,000 บาท","decline":"ไม่สะดวกตอบ","น่าจะมา":"ไปแน่นอน","อาจมา ขึ้นกับเงื่อนไข":"อาจจะไป ขึ้นกับเงื่อนไข","ไม่น่ามา":"ไม่น่าไป"};
const zoneOptions = questions.find(question => question.id === "zones")?.options ?? [];
const activityScene = 4;

export function rehydrateDreamState(run?: LocalRun | null, accepted?: AcceptedResult | null): DreamState {
  if (run) {
    const story = validateStory(run.state.story, run.seed);
    return { planning: { ...(run.state.answers ?? {}) }, story };
  }
  if (accepted) {
    return { planning: { ...(accepted.answers ?? {}) }, story: validateStory(accepted.story,accepted.seed) };
  }
  return initialDream();
}

function findResumeScene(state: DreamState, isReplay: boolean, checkpoint?: StoryCheckpoint): number {
  if (isReplay) {
    if (!checkpoint) return 0;
    return checkpoint.replayEnergyDone ? checkpoint.scene : Math.min(checkpoint.scene, activityScene);
  }
  const emptySkips = new Set<string>();
  if (checkpoint) {
    // An older checkpoint may already be past the activity's new location.
    if (checkpoint.scene > activityScene && nextDisplayQuestion(activityScene, state, emptySkips)?.id === "energy") return activityScene;
    return checkpoint.scene;
  }
  for (let s = 0; s < 10; s++) {
    if (nextDisplayQuestion(s, state, emptySkips)) return s;
  }
  return 9;
}

export function DreamGame({
  playerSession,
  avatar,
  persistenceEnabled = false,
  initialPersistedRun = null,
  initialPersistedResult = null,
  initialPersistedHistory = [],
  historyTruncated = false,
}: {
  playerSession: PlayerSession;
  avatar: AvatarConfig;
  persistenceEnabled?: boolean;
  initialPersistedRun?: LocalRun | null;
  initialPersistedResult?: AcceptedResult | null;
  initialPersistedHistory?: AcceptedResult[];
  historyTruncated?: boolean;
}) {
  const name = playerSession.registration.name;
  let initialRecoveryFailed=false;
  let initialRestored:DreamState;
  let initialMemories=initialSession();
  try {
    initialRestored=rehydrateDreamState(initialPersistedRun,initialPersistedResult);
    for(const record of initialPersistedHistory) {
      initialMemories=collectRun(initialMemories,rehydrateDreamState(null,record),record.seed,record.scoring,record.runId);
      for(const photo of record.photos ?? []) initialMemories=collectPhoto(initialMemories,photo,false);
    }
    for(const photo of initialPersistedRun?.state.photos ?? []) initialMemories=collectPhoto(initialMemories,photo,true);
  } catch {initialRecoveryFailed=true;initialRestored=initialDream();}
  const initialIsReplay = Boolean(initialPersistedRun?.state.isReplay);
  const initialFinished = Boolean(!initialPersistedRun && initialPersistedResult);
  const [data,setData] = useState<DreamState>(() => initialRestored);
  const [currentAvatar,setCurrentAvatar] = useState<AvatarConfig>(() => initialPersistedRun?.avatar ?? initialPersistedResult?.avatar ?? avatar);
  const [scene,setScene] = useState<number>(() => (initialFinished ? 9 : initialPersistedRun ? findResumeScene(initialRestored, initialIsReplay, initialPersistedRun.state.checkpoint) : 0));
  const [replayMode,setReplayMode] = useState<boolean>(() => initialIsReplay);
  const [replayEnergyDone,setReplayEnergyDone] = useState(()=>initialPersistedRun?.state.checkpoint?.replayEnergyDone ?? false);
  const [replayTickets,setReplayTickets] = useState<string[]>(()=>initialPersistedRun?.state.fictionalEnergy ?? []);
  const [encounterSeed,setEncounterSeed] = useState<number>(() => initialPersistedRun?.seed ?? generatePlaythroughSeed());
  const [intro,setIntro] = useState<boolean>(() => !initialFinished && !initialPersistedRun?.state.checkpoint && !(initialPersistedRun && Object.keys(initialPersistedRun.state.answers ?? {}).length > 0 && !initialIsReplay));
  const [encounterDone,setEncounterDone] = useState(()=>initialPersistedRun?.state.checkpoint?.encounterDone ?? false);
  const [relationshipDone,setRelationshipDone] = useState(()=>initialPersistedRun?.state.checkpoint?.relationshipDone ?? false);
  const [relationshipFriendId,setRelationshipFriendId] = useState<ZoneFriend["id"]|null>(null);
  const [selection,setSelection] = useState<string[]>(() => initialIsReplay && scene === activityScene && !replayEnergyDone ? replayTickets : []);
  const [skippedQuestions,setSkippedQuestions] = useState<Set<string>>(()=>new Set());
  const [text,setText] = useState("");
  const [budgetComfortDraft, setBudgetComfortDraft] = useState<string>(() => initialRestored.planning.budget_comfort?.[0] ?? "");
  const [budgetMaxDraft, setBudgetMaxDraft] = useState<string>(() => initialRestored.planning.budget_max?.[0] ?? "");
  const [schedulePeriodDraft, setSchedulePeriodDraft] = useState<string>(() => initialRestored.planning.period?.[0] ?? "");
  const [scheduleDaysDraft, setScheduleDaysDraft] = useState<string[]>(() => initialRestored.planning.days ?? []);
  const [travelModeDraft, setTravelModeDraft] = useState<string>(() => initialRestored.planning.transport?.[0] ?? "");
  const [travelNeedsDraft, setTravelNeedsDraft] = useState<string[]>(() => initialRestored.planning.transport_needs ?? []);
  const [designerVenueDraft, setDesignerVenueDraft] = useState<string>(() => initialRestored.planning.venue?.[0] ?? "");
  const [designerThemeDraft, setDesignerThemeDraft] = useState<string>(() => initialRestored.planning.theme?.[0] ?? "");
  const [designerDressDraft, setDesignerDressDraft] = useState<string>(() => initialRestored.planning.dress?.[0] ?? "");
  const [error,setError] = useState("");
  const [zoneVisit,setZoneVisit] = useState<string|null>(null);
  const [finished,setFinished] = useState<boolean>(() => initialFinished);
  const [session,setSession] = useState(() => initialMemories);
  const [roam,setRoam] = useState(initialDream);
  const [paused,setPaused] = useState(false);
  const [speed,setSpeed] = useState<Speed>(1);
  const [reactionState,setReactionState] = useState<{ questionId:string; text:string; advanceScene:boolean; token:number }|null>(null);
  const [authoritativeScoring, setAuthoritativeScoring] = useState<ScoringV21Result | ScoringV22Result | ScoringV23Result | ScoringV24Result | ScoringV25Result | ScoringV26Result | ScoringV27Result | null>(() => initialPersistedResult?.scoring ?? null);
  const [acceptedRevision, setAcceptedRevision] = useState<number | null>(() => initialPersistedResult?.revision ?? null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error" | "conflict">("idle");
  const [saveMessage, setSaveMessage] = useState("");
  const [finalizing, setFinalizing] = useState(false);
  const [finalizeError, setFinalizeError] = useState("");
  const [recoveryError] = useState(initialRecoveryFailed);
  const [themePopularity, setThemePopularity] = useState<PublicPopularityResponse | null>(null);
  const [artistPopularity, setArtistPopularity] = useState<PublicPopularityResponse | null>(null);
  const runIdRef = useRef<string | null>(initialPersistedRun?.id ?? null);
  const revisionRef = useRef<number>(initialPersistedRun?.revision ?? 0);
  const finalizeKeyRef = useRef<string>(createOperationKey("fin"));
  const finalizationAttemptRef = useRef<{runId:string;revision:number;key:string}|null>(null);
  const pendingSaveRef = useRef<{ data: DreamState; avatar: AvatarConfig; seed: number; fictionalEnergy?:string[];checkpoint:StoryCheckpoint;photos:AvatarConfig[] } | null>(null);
  const lastUnsavedRef = useRef<{ data: DreamState; avatar: AvatarConfig; seed: number; fictionalEnergy?:string[];checkpoint:StoryCheckpoint;photos:AvatarConfig[] } | null>(null);
  const savingPromiseRef = useRef<Promise<boolean> | null>(null);
  const reactionTokenRef = useRef(0);
  const reactionCommittedToken = useRef(0);
  const playback = useRef({paused,speed});
  const reactionPacerRef = useRef<ReturnType<typeof createPacer>|null>(null);
  const continueRef = useRef<ReturnType<typeof createPacer>|null>(null);
  useEffect(()=>{playback.current={paused,speed};},[paused,speed]);

  const flushSaveQueue = useCallback(async (): Promise<boolean> => {
    if (!persistenceEnabled || !runIdRef.current) return true;
    if (savingPromiseRef.current) return savingPromiseRef.current;
    const job = (async () => {
      let ok = true;
      while (pendingSaveRef.current && runIdRef.current) {
        const snap = pendingSaveRef.current;
        pendingSaveRef.current = null;
        setSaveStatus("saving");
        setSaveMessage("");
        try {
          const encoded = encodeStory(snap.data.story, snap.seed);
          const res = await localPlayer.save(
            runIdRef.current,
            revisionRef.current,
            snap.data.planning,
            encoded,
            snap.avatar,
            snap.fictionalEnergy,
            snap.checkpoint,
            snap.photos,
          );
          revisionRef.current = res.revision;
          lastUnsavedRef.current = null;
          setSaveStatus("saved");
        } catch (err) {
          ok = false;
          lastUnsavedRef.current = snap;
          if (err instanceof PlayerApiError && err.status === 409) {
            setSaveStatus("conflict");
            setSaveMessage("พบข้อมูลใหม่กว่าในแท็บอื่น");
            break;
          } else if (err instanceof PlayerApiError && err.status === 401) {
            setSaveStatus("error");
            setSaveMessage("เซสชันหมดอายุ กรุณารีเฟรชหน้า");
            break;
          } else {
            setSaveStatus("error");
            setSaveMessage("บันทึกไม่สำเร็จ");
            break;
          }
        }
      }
      savingPromiseRef.current = null;
      return ok;
    })();
    savingPromiseRef.current = job;
    return job;
  }, [persistenceEnabled]);

  const queueCheckpointSave = useCallback(
    (nextData: DreamState, nextAvatar: AvatarConfig = currentAvatar, nextSeed: number = encounterSeed, fictionalEnergy: string[] | undefined = replayMode && replayTickets.length ? replayTickets : undefined) => {
      if (!persistenceEnabled || !runIdRef.current || recoveryError) return;
      pendingSaveRef.current = { data: nextData, avatar: nextAvatar, seed: nextSeed, fictionalEnergy,checkpoint:{scene,encounterDone,relationshipDone,replayExplorationDone:replayEnergyDone,replayEnergyDone},photos:session.currentRunPhotos.map(photo=>photo.avatar) };
      void flushSaveQueue();
    },
    [persistenceEnabled, recoveryError, currentAvatar, encounterSeed, replayMode, replayTickets, scene, encounterDone, relationshipDone, replayEnergyDone, session.currentRunPhotos, flushSaveQueue],
  );
  useEffect(()=>{if(persistenceEnabled && !finished)queueCheckpointSave(data);},[persistenceEnabled,finished,data,queueCheckpointSave]);

  const reloadLatestDraft = useCallback(async () => {
    if (!persistenceEnabled || !runIdRef.current) return;
    try {
      const latest = await localPlayer.getRun(runIdRef.current);
      revisionRef.current = latest.revision;
      finalizationAttemptRef.current = null;
      finalizeKeyRef.current = createOperationKey("fin");
      const restored = rehydrateDreamState(latest, null);
      setData(restored);
      setBudgetComfortDraft(restored.planning.budget_comfort?.[0] ?? "");
      setBudgetMaxDraft(restored.planning.budget_max?.[0] ?? "");
      setSchedulePeriodDraft(restored.planning.period?.[0] ?? "");
      setScheduleDaysDraft(restored.planning.days ?? []);
      setTravelModeDraft(restored.planning.transport?.[0] ?? "");
      setTravelNeedsDraft(restored.planning.transport_needs ?? []);
      setDesignerVenueDraft(restored.planning.venue?.[0] ?? "");
      setDesignerThemeDraft(restored.planning.theme?.[0] ?? "");
      setDesignerDressDraft(restored.planning.dress?.[0] ?? "");
      setCurrentAvatar(latest.avatar);
      setEncounterSeed(latest.seed);
      const isReplay = Boolean(latest.state.isReplay);
      const nextScene = findResumeScene(restored, isReplay, latest.state.checkpoint);
      setScene(nextScene);
      setReplayMode(isReplay);
      setZoneVisit(null);
      setSelection(isReplay && nextScene === activityScene && !latest.state.checkpoint?.replayEnergyDone ? latest.state.fictionalEnergy ?? [] : []);
      setEncounterDone(latest.state.checkpoint?.encounterDone ?? false);
      setRelationshipDone(latest.state.checkpoint?.relationshipDone ?? false);
      setReplayEnergyDone(latest.state.checkpoint?.replayEnergyDone ?? false);
      setReplayTickets(latest.state.fictionalEnergy ?? []);
      setSession(previous=>{
        let restored:typeof previous={...previous,currentRunPhotos:[]};
        for(const photo of latest.state.photos ?? [])restored=collectPhoto(restored,photo,true);
        return restored;
      });
      setIntro(false);
      setSaveStatus("saved");
      setSaveMessage("");
      lastUnsavedRef.current = null;
    } catch {
      setSaveStatus("error");
      setSaveMessage("ไม่สามารถโหลดข้อมูลล่าสุดได้");
    }
  }, [persistenceEnabled]);

  const finalizeCurrentRun = useCallback(async () => {
    if (!persistenceEnabled || !runIdRef.current) {
      const scoring = deriveResult(replayMode ? { ...data, planning: { ...data.planning, energy: replayTickets } } : data, encounterSeed).scoring;
      setAuthoritativeScoring(scoring);
      setSession((previous) => collectRun(previous, data, encounterSeed, scoring));
      setFinished(true);
      return;
    }
    setFinalizing(true);
    setFinalizeError("");
    try {
      if (!finalizationAttemptRef.current) {
        pendingSaveRef.current = { data, avatar: currentAvatar, seed: encounterSeed, fictionalEnergy:replayMode && replayTickets.length ? replayTickets : undefined,checkpoint:{scene,encounterDone,relationshipDone,replayExplorationDone:replayEnergyDone,replayEnergyDone},photos:session.currentRunPhotos.map(photo=>photo.avatar) };
        const saved = await flushSaveQueue();
        if (!saved) {
          setFinalizeError("ไม่สามารถบันทึกคำตอบล่าสุดก่อนส่งได้ กรุณาลองอีกครั้ง");
          return;
        }
        finalizationAttemptRef.current = {runId:runIdRef.current,revision:revisionRef.current,key:finalizeKeyRef.current};
      }
      const attempt=finalizationAttemptRef.current;
      const finalized = await localPlayer.finalize(
        attempt.runId,
        attempt.revision,
        attempt.key,
      );
      setAuthoritativeScoring(finalized.scoring);
      setAcceptedRevision(finalized.acceptedRevision);
      runIdRef.current = null;
      finalizationAttemptRef.current = null;
      setSession((previous) => collectRun(previous, data, encounterSeed, finalized.scoring, finalized.runId));
      setFinished(true);
    } catch (err) {
      if (err instanceof PlayerApiError && err.status === 409) {
        setFinalizeError("พบการแก้ไขจากแท็บอื่น กรุณาโหลดข้อมูลล่าสุดแล้วลองส่งใหม่");
      } else if (err instanceof PlayerApiError && err.status === 401) {
        setFinalizeError("เซสชันหมดอายุ กรุณารีเฟรชหน้าเพื่อลงทะเบียนใหม่");
      } else {
        setFinalizeError("ยังไม่สามารถส่งคำตอบได้ กรุณาลองส่งอีกครั้ง");
      }
    } finally {
      setFinalizing(false);
    }
  }, [persistenceEnabled, data, currentAvatar, encounterSeed, replayMode, replayTickets, scene, encounterDone, relationshipDone, replayEnergyDone, session.currentRunPhotos, flushSaveQueue]);

  const encounter = chooseEncounters(encounterSeed,data).find(item=>item.scene===scene);
  const pending = replayMode ? replayQuestion(scene,replayEnergyDone) : nextDisplayQuestion(scene,data,skippedQuestions);
  const availableFriends=deriveFriendships(data).filter(friend=>friend.status === "shared" || friend.status === "quiet");
  const relationshipFriend=availableFriends.find(friend=>friend.id === relationshipFriendId) ?? availableFriends[0];
  // The optional relationship choice now lives inside the completed Zone interaction.
  const showRelationship=false;
  const showEncounter = Boolean(scene === 2 && encounter && shouldOfferEncounter(encounterSeed,scene) && !encounterDone);
  const activeScenario = behavioralScenarios.find(item => item.scene === scene);
  const showScenario = Boolean(!intro && !finished && !showEncounter && !showRelationship && !reactionState && activeScenario && !data.story.scenarioChoices?.[activeScenario.id]);

  useEffect(() => {
    if (!persistenceEnabled || finished) return;
    if (pending?.id === "theme" || (scene === 2 && !pending?.id === false && !data.planning.theme)) {
      void localPlayer.popularity("themes").then(setThemePopularity).catch(() => {});
    } else if (pending?.id === "artists") {
      void localPlayer.popularity("artists").then(setArtistPopularity).catch(() => {});
    }
  }, [persistenceEnabled, finished, pending?.id, scene, data.planning.theme]);

  useEffect(() => {
    if (finished || typeof window === "undefined") return;
    return preloadAssets(buildScenePreloadUrls(scene, currentAvatar));
  }, [scene, finished, currentAvatar]);

  const nextScene = useCallback(()=>{
    continueRef.current?.cancel();
    reactionPacerRef.current?.cancel();
    setReactionState(null);
    if(scene===9){void finalizeCurrentRun();return;}
    setScene(scene+1);setIntro(true);setEncounterDone(false);setRelationshipDone(false);setRelationshipFriendId(null);setSelection([]);setText("");setBudgetComfortDraft("");setBudgetMaxDraft("");setSchedulePeriodDraft("");setScheduleDaysDraft([]);setTravelModeDraft("");setTravelNeedsDraft([]);setDesignerVenueDraft("");setDesignerThemeDraft("");setDesignerDressDraft("");setError("");setZoneVisit(null);
  },[scene,finalizeCurrentRun]);
  function submitCombinedSchedule() {
    if (reactionState) return;
    if (!schedulePeriodDraft || scheduleDaysDraft.length === 0) {
      setError("กรุณาเลือกทั้งช่วงเวลาและวันในสัปดาห์ที่สะดวก");
      return;
    }
    const periodQ = questions.find((q) => q.id === "period")!;
    const daysQ = questions.find((q) => q.id === "days")!;
    let next = data.planning.period
      ? updatePlanningAnswer(data, "period", [schedulePeriodDraft])
      : answerQuestion(data, periodQ, [schedulePeriodDraft]);
    if (!next) { setError("กรุณาตรวจสอบช่วงเวลาที่เลือกอีกครั้ง"); return; }
    next = next.planning.days
      ? updatePlanningAnswer(next, "days", scheduleDaysDraft)
      : answerQuestion(next, daysQ, scheduleDaysDraft);
    if (!next) { setError("กรุณาตรวจสอบวันที่เลือกอีกครั้ง"); return; }
    const nextInScene = nextDisplayQuestion(scene, next, skippedQuestions);
    const showReaction = shouldShowReaction("days", nextInScene?.id, next);
    setData(next);
    queueCheckpointSave(next);
    setSelection([]);
    setText("");
    setError("");
    if (showReaction) {
      const reactionText = responseDialogue("days", scheduleDaysDraft, next);
      const token = ++reactionTokenRef.current;
      setReactionState({ questionId: "days", text: reactionText, advanceScene: !nextInScene, token });
    } else if (!nextInScene) {
      nextScene();
    }
  }
  function submitCombinedTravel() {
    if (reactionState) return;
    if (!travelModeDraft || travelNeedsDraft.length === 0) {
      setError("กรุณาเลือกวิธีเดินทางและสิ่งที่อยากให้เตรียมเผื่อไว้");
      return;
    }
    const transportQ = questions.find((q) => q.id === "transport")!;
    const needsQ = questions.find((q) => q.id === "transport_needs")!;
    let next = data.planning.transport
      ? updatePlanningAnswer(data, "transport", [travelModeDraft])
      : answerQuestion(data, transportQ, [travelModeDraft]);
    if (!next) { setError("กรุณาตรวจสอบวิธีเดินทางอีกครั้ง"); return; }
    next = next.planning.transport_needs
      ? updatePlanningAnswer(next, "transport_needs", travelNeedsDraft)
      : answerQuestion(next, needsQ, travelNeedsDraft);
    if (!next) { setError("กรุณาตรวจสอบตัวเลือกการเดินทางอีกครั้ง"); return; }
    const nextInScene = nextDisplayQuestion(scene, next, skippedQuestions);
    const showReaction = shouldShowReaction("transport_needs", nextInScene?.id, next);
    setData(next);
    queueCheckpointSave(next);
    setSelection([]);
    setText("");
    setError("");
    if (showReaction) {
      const reactionText = responseDialogue("transport_needs", travelNeedsDraft, next);
      const token = ++reactionTokenRef.current;
      setReactionState({ questionId: "transport_needs", text: reactionText, advanceScene: !nextInScene, token });
    } else if (!nextInScene) {
      nextScene();
    }
  }
  function submitPartyDesigner() {
    if (reactionState) return;
    const trimmedTheme = designerThemeDraft.trim();
    const trimmedDress = designerDressDraft.trim();
    if (!designerVenueDraft || !trimmedTheme || !trimmedDress) {
      setError("กรุณาเลือกสถานที่ ธีมงาน และ Dress Code ให้ครบทั้ง 3 ส่วน");
      return;
    }
    if (trimmedDress === "เสื้อช็อป") {
      setError("กรุณาเลือกหรือพิมพ์แนวการแต่งกายอื่นแทน");
      return;
    }
    const venueQ = questions.find((q) => q.id === "venue")!;
    const themeQ = questions.find((q) => q.id === "theme")!;
    const dressQ = questions.find((q) => q.id === "dress")!;
    let next = data.planning.venue
      ? updatePlanningAnswer(data, "venue", [designerVenueDraft])
      : answerQuestion(data, venueQ, [designerVenueDraft]);
    if (!next) { setError("กรุณาตรวจสอบรูปแบบสถานที่อีกครั้ง"); return; }
    next = next.planning.theme
      ? updatePlanningAnswer(next, "theme", [trimmedTheme])
      : answerQuestion(next, themeQ, [trimmedTheme]);
    if (!next) { setError("กรุณาตรวจสอบข้อความธีมงานอีกครั้ง"); return; }
    next = next.planning.dress
      ? updatePlanningAnswer(next, "dress", [trimmedDress])
      : answerQuestion(next, dressQ, [trimmedDress]);
    if (!next) { setError("กรุณาตรวจสอบ Dress Code อีกครั้ง"); return; }
    const nextInScene = nextDisplayQuestion(scene, next, skippedQuestions);
    const showReaction = shouldShowReaction("dress", nextInScene?.id, next);
    setData(next);
    queueCheckpointSave(next);
    setSelection([]);
    setText("");
    setError("");
    if (showReaction) {
      const reactionText = responseDialogue("dress", [trimmedDress], next);
      const token = ++reactionTokenRef.current;
      setReactionState({ questionId: "dress", text: reactionText, advanceScene: !nextInScene, token });
    } else if (!nextInScene) {
      nextScene();
    }
  }
  function submitCombinedBudget() {
    if (reactionState) return;
    if (!budgetComfortDraft || !budgetMaxDraft) {
      setError("กรุณาเลือกคำตอบให้ครบทั้งสองข้อ");
      return;
    }
    if (!budgetValid(budgetComfortDraft, budgetMaxDraft)) {
      setError("เพดานราคาสูงสุดต้องไม่น้อยกว่าราคาที่อยากจ่าย กรุณาเลือกข้อ 2 ใหม่");
      return;
    }
    const comfortQ = questions.find((q) => q.id === "budget_comfort")!;
    const maxQ = questions.find((q) => q.id === "budget_max")!;
    let next = data.planning.budget_comfort
      ? updatePlanningAnswer(data, "budget_comfort", [budgetComfortDraft])
      : answerQuestion(data, comfortQ, [budgetComfortDraft]);
    if (!next) { setError("คุณตรวจสอบช่วงงบอีกครั้ง"); return; }
    next = next.planning.budget_max
      ? updatePlanningAnswer(next, "budget_max", [budgetMaxDraft])
      : answerQuestion(next, maxQ, [budgetMaxDraft]);
    if (!next) { setError("เพดานราคาสูงสุดต้องไม่น้อยกว่าราคาที่อยากจ่าย กรุณาเลือกข้อ 2 ใหม่"); return; }
    const nextInScene = nextDisplayQuestion(scene, next, skippedQuestions);
    const showReaction = shouldShowReaction("budget_max", nextInScene?.id, next);
    setData(next);
    queueCheckpointSave(next);
    setSelection([]);
    setText("");
    setError("");
    if (showReaction) {
      const reactionText = responseDialogue("budget_max", [budgetMaxDraft], next);
      const token = ++reactionTokenRef.current;
      setReactionState({ questionId: "budget_max", text: reactionText, advanceScene: !nextInScene, token });
    } else if (!nextInScene) {
      nextScene();
    }
  }
  function submit() {
    if (!pending || reactionState) return;
    if (replayMode && pending.id === "energy") {
      setReplayTickets([...selection]);
      setReplayEnergyDone(true);
      setSelection([]);
      const token = ++reactionTokenRef.current;
      setReactionState({ questionId: "energy", text: "พิธีกร: ได้ลิสต์กิจกรรมรอบนี้แล้ว ไปต่อกันเลย!", advanceScene: true, token });
      return;
    }
    const values = pending.type === "text" ? (pending.id === "artists" ? text.split(/[,，]/).map(v=>v.trim()).filter(Boolean) : text.trim() ? [text.trim()] : []) : selection;
    const next=answerQuestion(data,pending,values);
    if(!next){setError(pending.id === "budget_max" ? "งบสูงสุดต้องไม่น้อยกว่างบที่สบายใจ" : pending.id === "artists" ? "คุณเลือกศิลปินได้ไม่เกิน 3 ชื่อ และแต่ละชื่อต้องไม่ซ้ำกัน" : "คุณตรวจสอบจำนวนและตัวเลือกอีกครั้ง");return;}
    const nextInScene = nextDisplayQuestion(scene, next, skippedQuestions);
    const showReaction = shouldShowReaction(pending.id, nextInScene?.id, next);
    setData(next);
    queueCheckpointSave(next);
    setSelection([]);
    setText("");
    setError("");
    if (showReaction) {
      const reactionText = responseDialogue(pending.id, values, next);
      const token = ++reactionTokenRef.current;
      setReactionState({ questionId: pending.id, text: reactionText, advanceScene: !nextInScene, token });
    } else if (!nextInScene) {
      nextScene();
    }
  }
  const advanceReactionOnce = useCallback((state: { token: number; advanceScene: boolean }) => {
    if (reactionCommittedToken.current === state.token) return;
    reactionCommittedToken.current = state.token;
    reactionPacerRef.current?.cancel();
    reactionPacerRef.current = null;
    setReactionState(null);
    if (state.advanceScene) nextScene();
  }, [nextScene]);

  // Reaction Transition Mode (M13.13): brief 1.5–2.5s floating SpeechBubble that auto-dismisses & advances once.
  useEffect(()=>{
    if (!reactionState) return;
    const { token, text: reactionText, advanceScene } = reactionState;
    const active = createPacer(()=>{
      advanceReactionOnce({ token, advanceScene });
    });
    reactionPacerRef.current = active;
    active.schedule(reactionDurationMs(reactionText), playback.current.speed);
    if (playback.current.paused) active.pause();
    return ()=>{ active.cancel(); if (reactionPacerRef.current === active) reactionPacerRef.current = null; };
  },[reactionState, advanceReactionOnce]);

  useEffect(()=>{
    const active = reactionPacerRef.current;
    if (active) {
      active.pause();
      if (!paused) active.resume(speed);
    }
    const cont = continueRef.current;
    if (cont) {
      cont.pause();
      if (!paused) cont.resume(speed);
    }
  },[paused, speed]);

  const autoContinue = !reactionState && !finalizing && !finalizeError && canAutoContinue({intro,encounterPending:showEncounter || showRelationship || showScenario,questionPending:Boolean(pending),finished});
  useEffect(()=>{
    if (!autoContinue) return;
    // No control-only completion screen: advance directly to next scene cleanly (pause-safe)
    const active=createPacer(nextScene);
    continueRef.current=active;
    active.schedule(650, playback.current.speed);
    if (playback.current.paused) active.pause();
    return ()=>{active.cancel();if(continueRef.current===active)continueRef.current=null;};
  },[autoContinue,nextScene]);

  const lastAnswered = !replayMode && [...activeQuestions].reverse().find(item=>displaySceneOf(item)===scene && item.id in data.planning);
  const prevSceneLastAnswered = !replayMode && scene > 0 && [...activeQuestions].reverse().find(item=>displaySceneOf(item)===scene-1 && item.id in data.planning);
  function editQuestion(target: typeof questions[number]) {
    reactionPacerRef.current?.cancel();
    continueRef.current?.cancel();
    setReactionState(null);
    const previous=data.planning[target.id] ?? [];
    setScene(displaySceneOf(target));
    setIntro(false);
    setEncounterDone(true);
    setRelationshipDone(true);
    setSelection(target.type === "text" ? [] : previous);
    setText(target.type === "text" ? previous.join(", ") : "");
    if (target.id === "budget_comfort" || target.id === "budget_max") {
      setBudgetComfortDraft(data.planning.budget_comfort?.[0] ?? "");
      setBudgetMaxDraft(data.planning.budget_max?.[0] ?? "");
    }
    if (target.id === "period" || target.id === "days") {
      setSchedulePeriodDraft(data.planning.period?.[0] ?? "");
      setScheduleDaysDraft(data.planning.days ?? []);
    }
    if (target.id === "transport" || target.id === "transport_needs") {
      setTravelModeDraft(data.planning.transport?.[0] ?? "");
      setTravelNeedsDraft(data.planning.transport_needs ?? []);
    }
    if (target.id === "venue" || target.id === "theme" || target.id === "dress") {
      setDesignerVenueDraft(data.planning.venue?.[0] ?? "");
      setDesignerThemeDraft(data.planning.theme?.[0] ?? "");
      setDesignerDressDraft(data.planning.dress?.[0] ?? "");
    }
    setData(reopenAnswer(data,target.id));
    setSkippedQuestions(prev=>{const next=new Set(prev);next.delete(target.id);if(target.id === "artists")next.delete("artist_premium");return next;});
    setError("");
  }
  function editPrevious() {
    if (lastAnswered) editQuestion(lastAnswered);
    else if (prevSceneLastAnswered) editQuestion(prevSceneLastAnswered);
  }
  const available= pending?.options ?? [];
  const previousZone = useRef<string|null>(null);
  useEffect(()=>{
    const returning = Boolean(previousZone.current && !zoneVisit && pending?.id === "energy");
    previousZone.current = zoneVisit;
    const target = zoneVisit ? document.querySelector(".zone-experience") : returning ? document.querySelector(".exploration-hub") : null;
    if (target) window.scrollTo(0,Math.max(0,window.scrollY + target.getBoundingClientRect().top - 12));
    else window.scrollTo(0,0);
  },[scene,intro,showEncounter,pending?.id,zoneVisit]);
  const isCombinedScheduleScene = Boolean(scene === 0 && !intro && !finished && !showEncounter && !showRelationship && !showScenario && !reactionState && (pending?.id === "period" || pending?.id === "days"));
  const isCombinedTravelScene = Boolean(scene === 1 && !intro && !finished && !showEncounter && !showRelationship && !showScenario && !reactionState && (pending?.id === "transport" || pending?.id === "transport_needs"));
  const isPartyDesignerScene = Boolean(scene === 2 && !intro && !finished && !showEncounter && !showRelationship && !showScenario && !reactionState && (pending?.id === "venue" || pending?.id === "theme" || pending?.id === "dress"));
  const activeVisualQId = reactionState ? reactionState.questionId : pending?.id;
  const currentPeriod = isCombinedScheduleScene ? schedulePeriodDraft : activeVisualQId === "period" && !reactionState ? selection[0] : data.planning.period?.[0];
  const currentDays = isCombinedScheduleScene ? scheduleDaysDraft : activeVisualQId === "days" && !reactionState ? selection : data.planning.days;
  const currentTheme = isPartyDesignerScene ? designerThemeDraft : activeVisualQId === "theme" && !reactionState ? text : data.planning.theme?.[0];
  const currentFood = activeVisualQId === "food" && !reactionState ? selection : data.planning.food;
  const currentDrinks = activeVisualQId === "drinks" && !reactionState ? selection : data.planning.drinks;
  const currentEnergy = replayMode ? (activeVisualQId === "energy" && !reactionState ? selection : replayTickets) : activeVisualQId === "energy" && !reactionState ? selection : data.planning.energy;
  const currentGenres = activeVisualQId === "genres" && !reactionState ? selection : data.planning.genres;
  const currentPerf = activeVisualQId === "performance" && !reactionState ? selection[0] : data.planning.performance?.[0];
  const currentTransport = isCombinedTravelScene ? travelModeDraft : activeVisualQId === "transport" && !reactionState ? selection[0] : data.planning.transport?.[0];
  const currentVenue = isPartyDesignerScene ? designerVenueDraft : activeVisualQId === "venue" && !reactionState ? selection[0] : data.planning.venue?.[0];
  const currentArea = activeVisualQId === "area" && !reactionState ? selection[0] : data.planning.area?.[0];
  const visualState:SceneVisualState = {
    period: currentPeriod,
    days: currentDays,
    theme: currentTheme,
    venue: currentVenue,
    area: currentArea,
    transport: currentTransport,
    food: currentFood,
    drinks: currentDrinks,
    genres: currentGenres,
    performance: currentPerf,
    visitedZones: data.story.visitedZones,
    endingTitle: scene === 8 ? deriveEnding(data).title : undefined,
  };
  const bearPose:BearPose = scene === 2 ? (intro || showEncounter ? "wave" : "talk") : scene === 3 ? (activeVisualQId === "drinks" ? "drink" : activeVisualQId === "food" || activeVisualQId === "catering" ? "eat" : "talk") : scene === 4 ? (zoneVisit === "Dance Floor" ? "dance" : zoneVisit === "Chill Zone" ? "sit" : zoneVisit ? "cheer" : "walk") : scene === 6 ? (showRelationship ? "cheer" : "think") : scene === 8 ? "wave" : "stand";
  const activeZoneFriend = zoneVisit ? zoneFriends.find(f => f.zone === zoneVisit)?.id : null;
  const zoneRelationshipFriend = availableFriends.find(friend=>friend.id === activeZoneFriend);
  const activeNpc:NpcId|null = finished ? null : scene === 2 ? "friendA" : scene === 3 ? "khao" : scene === 4 ? (activeZoneFriend ?? "friendA") : scene === 6 ? (relationshipFriend?.id ?? "ton") : scene === 8 ? (availableFriends[0]?.id ?? "friendA") : null;
  const exploringZones = !intro && !finished && !reactionState && pending?.id === "energy";
  const zoneWorld = exploringZones ? (
    <ExplorationMap
      options={zoneOptions}
      selected={selection}
      visited={data.story.visitedZones}
      actions={data.story.zoneActions}
      active={zoneVisit}
      avatar={currentAvatar}
      paused={paused}
      speed={speed}
      onPausedChange={setPaused}
      onPhoto={capturedAvatar=>setSession(previous=>collectPhoto(previous,capturedAvatar))}
      allowPreferences={false}
      onVisit={zone=>{
        setZoneVisit(zone);
        setData(previous=>visitZone(previous,zone));
      }}
      onReturn={()=>setZoneVisit(null)}
      onAction={(zone,action)=>setData(previous=>chooseZoneAction(previous,zone,action))}
      relationship={zoneRelationshipFriend ? {
        selected: data.story.relationship?.friendId === zoneRelationshipFriend.id ? data.story.relationship.kind : undefined,
        options: relationshipOptions(data),
        onSelect: kind=>setData(previous=>chooseRelationship(previous,zoneRelationshipFriend.id,kind)),
      } : undefined}
    />
  ) : null;
  function toggleActivity(option: string) {
    if (pending?.id !== "energy" || reactionState) return;
    setError("");
    setSelection(previous=>toggleSelection(pending,previous,option));
  }
  const activeVisualOptions = questions.find(item=>item.id === activeVisualQId)?.options ?? available;
  const isCombinedBudgetScene = Boolean(scene === 7 && !intro && !finished && !showEncounter && !showRelationship && !reactionState && (pending?.id === "budget_comfort" || pending?.id === "budget_max"));
  // Layer 2 (Scene Elements): Preserved interactive previews for both draft Question Mode and committed Reaction Transition Mode.
  const sceneWorld = scene === 0 && intro && !finished ? <PlanningNotification/> : scene === 8 && !finished ? <><FarewellGallery state={data} paused={paused} speed={speed} instant={!intro} runPhotos={session.currentRunPhotos} closing={activeVisualQId === "closing" && !reactionState ? selection : data.planning.closing}/>{activeVisualQId === "closing" && <ClosingStageVisual selected={reactionState ? (data.planning.closing ?? []) : selection}/>}</> : scene === 7 && !intro && !finished && !showEncounter && !showRelationship ? <BudgetDesk comfortable={budgetComfortDraft || data.planning.budget_comfort?.[0]} maximum={budgetMaxDraft || data.planning.budget_max?.[0]} labels={labels} artistPremium={activeVisualQId === "artist_premium" && !reactionState ? selection[0] : data.planning.artist_premium?.[0]} artists={data.planning.artists} /> : zoneWorld ?? (!intro && !finished && !showEncounter && !showRelationship && !showScenario && activeVisualQId && !isPartyDesignerScene
    ? activeVisualQId === "venue" ? <VenuePreviewShowcase choice={currentVenue} /> : activeVisualQId === "partner" ? <PartnerStageVisual choice={reactionState ? data.planning.partner?.[0] : selection[0]} /> : activeVisualQId === "area" ? <AreaHighlightMap selected={reactionState ? (data.planning.area ?? []) : selection} /> : (activeVisualQId === "genres" || activeVisualQId === "performance" || activeVisualQId === "artists") ? <ConcertEnvironment genres={currentGenres} performance={currentPerf} artists={(!reactionState && pending?.id === "artists" ? text.split(/[,，]/).map(value=>value.trim()).filter(Boolean) : data.planning.artists ?? [])}/> : activeVisualQId === "energy" ? <EnergyTickets options={activeVisualOptions} selected={currentEnergy ?? []} hideStations onToggle={toggleActivity} /> : activeVisualQId === "food" ? <FoodPlate options={activeVisualOptions} selected={currentFood ?? []} avatar={currentAvatar} hideMenu onToggle={option=>{if(reactionState)return;setError("");setSelection(previous=>previous.includes(option) ? previous.filter(value=>value!==option) : [...previous,option]);}} /> : activeVisualQId === "catering" ? <CateringFormatPreview choice={reactionState ? data.planning.catering?.[0] : selection[0]} /> : activeVisualQId === "drinks" ? <BeverageCounter selected={currentDrinks ?? []} avatar={currentAvatar}/> : (activeVisualQId === "transport" || activeVisualQId === "transport_needs") ? <TravelEnvironment choice={currentTransport} avatar={currentAvatar}/> : null
    : null);
  const venueActive = !intro && !finished && !showEncounter && !showRelationship && !showScenario && (activeVisualQId === "venue" || isPartyDesignerScene);
  const themeActive = scene === 2 && !intro && !finished && !showEncounter && !showScenario && (activeVisualQId === "theme" || isPartyDesignerScene);
  const travelActive = !intro && !finished && !showEncounter && !showRelationship && !showScenario && (activeVisualQId === "transport" || isCombinedTravelScene);
  const presentationMode: "narrative" | "question" | "reaction" | "postgame" = finished ? "postgame" : intro ? "narrative" : reactionState ? "reaction" : "question";
  const showPausedRecovery = needsPausedRecovery({ paused, mode: presentationMode, autoContinue });

  // Layer 3 (Narrative & Dialogue): Reaction Transition shows single-surface SpeechBubble; shared footer handles navigation.
  const activeDraftSelected = selection.length > 0 || text.trim().length > 0;
  const leadIn = pending ? questionLeadIn(pending.id,data) : null;
  const sceneNarrative = intro || finished || zoneVisit ? null : reactionState ? (
    <SpeechBubble
      speaker={reactionState.text.includes(":") ? reactionState.text.split(":")[0] : "เพื่อน A"}
      text={reactionState.text.includes(":") ? reactionState.text.split(":").slice(1).join(":").trim() : reactionState.text}
      variant="reaction"
      role="status"
      ariaLive="polite"
    />
  ) : showPausedRecovery ? null : (
    <>
      {scene === 0 && isCombinedScheduleScene && !schedulePeriodDraft && scheduleDaysDraft.length === 0 && <PlanningNotification />}
      {encounter && showEncounter ? (
        <SpeechBubble speaker="เพื่อนร่วมทาง" npcId={activeNpc ?? "friendA"} text={encounter.prompt} />
      ) : showRelationship && relationshipFriend ? (
        <SpeechBubble speaker={relationshipFriend.name} npcId={relationshipFriend.id} text="ลองชวนคุยต่อกับเพื่อนคนนี้ได้ตามสบาย หรือข้ามไปได้ทุกเมื่อ" />
      ) : pending && !showScenario && !isCombinedBudgetScene && !isCombinedScheduleScene && !isCombinedTravelScene && !isPartyDesignerScene && pending.id !== "venue" && pending.id !== "transport" && pending.id !== "energy" && leadIn ? (
        <SpeechBubble speaker={leadIn.speaker} npcId={speakerToNpcId(leadIn.speaker)} text={leadIn.text} quoted />
      ) : null}
    </>
  );
  const layoutMode = finished ? "finished" : intro ? "intro" : reactionState ? "centered" : isPartyDesignerScene || isCombinedScheduleScene ? "centered" : (sceneWorld || venueActive || themeActive || travelActive) ? "split" : "centered";
  const introExtraLines = [
    scene > 0 ? deriveEncounterConsequence(data,scene-1)?.text : null,
    scene === 5 ? zoneFriendCallback(data,"concert") : null,
    scene === 5 ? entranceCallback(data,"concert") : null,
    scene === 6 ? zoneFriendCallback(data,"mission") : null,
    scene === 8 ? `${deriveEnding(data).title} — ${deriveEnding(data).text}` : null,
    scene === 8 ? zoneFriendCallback(data,"farewell") : null,
    scene === 8 ? entranceCallback(data,"farewell") : null,
    scene === 8 ? deriveMission(data)?.text : null,
    ...(scene === 8 ? deriveFriendships(data).map(friend=>deriveFriendArc(data,friend.id)?.resolution) : []),
    scene === 8 ? farewellCallback(data) : null,
    scene === 8 ? partnerCallback(data) : null,
    scene === 8 ? priorityCallback(data) : null,
  ].filter((line): line is string => Boolean(line));
  const introBeats: StoryBeat[] = [
    ...sceneIntroBeats[scene],
    ...introExtraLines.map((line): StoryBeat => ({ kind: "narration", text: line })),
  ];
  const introduction = (
    <CinematicBeatPlayer
      scene={scene}
      title={sceneNames[scene]}
      clock={sceneClock(scene)}
      beats={introBeats}
      paused={paused}
      speed={speed}
      sceneTheme={sceneTheme(scene)}
      isMontage={scene === 8}
      hideInlineControls
      extraContent={scene === 9 ? <DreamPoster name={name} avatar={currentAvatar} theme={data.planning.theme?.[0]} /> : undefined}
      onTogglePause={() => setPaused((value) => !value)}
      onEditPrevious={prevSceneLastAnswered ? () => editQuestion(prevSceneLastAnswered) : undefined}
      onComplete={() => setIntro(false)}
    />
  );
  async function handlePostgameSave(updated: DreamState) {
    if (!persistenceEnabled || acceptedRevision === null) {
      setData(updated);
      return;
    }
    try {
      const res = await localPlayer.updateResponse(
        acceptedRevision,
        updated.planning,
        createOperationKey("pref"),
      );
      setAcceptedRevision(res.revision);
      setData({ ...updated, planning: res.answers });
      setSaveStatus("saved");
      setSaveMessage("");
    } catch {
      setSaveStatus("error");
      setSaveMessage("ไม่สามารถบันทึกการแก้ไขได้ กรุณาลองอีกครั้ง");
      throw new Error("Preference save failed");
    }
  }
  async function handleReplay() {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("en66_local_replay", "1");
      } catch {
        /* ignore storage restrictions */
      }
      // Full navigation starts a clean local-memory replay straight from the opening story.
      window.location.href = "/preview?replay=1";
      return;
    }
    if (persistenceEnabled) {
      setFinalizing(true);
      setFinalizeError("");
      try {
        const newRun = await localPlayer.run(currentAvatar, true);
        runIdRef.current = newRun.id;
        revisionRef.current = newRun.revision;
        finalizeKeyRef.current = createOperationKey("fin");
        finalizationAttemptRef.current = null;
        setSession((previous) => beginReplay(previous));
        setData(rehydrateDreamState(newRun, null));
        setReplayMode(true);
        setReplayEnergyDone(false);
        setReplayTickets([]);
        setEncounterSeed(newRun.seed);
        setSkippedQuestions(new Set());
        setScene(0);
        setIntro(true);
        setEncounterDone(false);
        setRelationshipDone(false);
        setRelationshipFriendId(null);
        setReactionState(null);
        setSaveStatus("idle");
        setSaveMessage("");
        setFinished(false);
      } catch {
        setFinalizeError("ไม่สามารถเริ่มรอบเล่นใหม่ได้ กรุณาลองอีกครั้ง");
      } finally {
        setFinalizing(false);
      }
      return;
    }
    setSession((previous) => beginReplay(previous));
    setData((previous) => startReplay(previous));
    setReplayMode(true);
    setReplayEnergyDone(false);
    setReplayTickets([]);
    setEncounterSeed((previous) => generatePlaythroughSeed(previous));
    setSkippedQuestions(new Set());
    setScene(0);
    setIntro(true);
    setEncounterDone(false);
    setRelationshipDone(false);
    setRelationshipFriendId(null);
    setReactionState(null);
    setBudgetComfortDraft("");
    setBudgetMaxDraft("");
    setSchedulePeriodDraft("");
    setScheduleDaysDraft([]);
    setTravelModeDraft("");
    setTravelNeedsDraft([]);
    setDesignerVenueDraft("");
    setDesignerThemeDraft("");
    setDesignerDressDraft("");
    setFinished(false);
  }
  const sceneMeta = sceneCompositionConfig[scene] ?? sceneCompositionConfig[0];
  const travelBackdropActive = scene === 1 && !intro && !finished && !showEncounter && !showRelationship && !showScenario && (activeVisualQId === "transport" || activeVisualQId === "transport_needs");
  const activeTravelSpec = travelBackdropActive
    ? resolveTravelVisual(activeVisualQId === "transport" ? currentTransport : data.planning.transport?.[0])
    : null;
  const venueBackdropSrc = venueActive ? resolveVenueEnvironment(currentVenue) : themeActive ? resolveVenueEnvironment(data.planning.venue?.[0]) : null;
  const backdropImage = venueBackdropSrc
    ?? activeTravelSpec?.backgroundImage
    ?? (scene === 5 && !intro ? "/images/phase3/scene-stage-floor-v1.webp" : sceneMeta.backgroundImage);
  const backdropFocal = venueBackdropSrc
    ? "center center"
    : activeTravelSpec?.focalPosition
      ?? (scene === 5 && !intro ? "center 44%" : sceneMeta.focalPosition);
  const showSharedFooter = !finished && !zoneVisit && (intro || showPausedRecovery);
  const previewingMusicGenre = pending?.id === "genres" && !intro && !reactionState && !finished
    && !showEncounter && !showScenario && !showRelationship && !zoneVisit && !finalizing && !finalizeError;
  const selectedGenreTrack = genrePreviewTrack(selection);
  const musicTrack = previewingMusicGenre
    ? (selection.length > 0 && selectedGenreTrack !== "ambient" ? selectedGenreTrack : null)
    : genrePreviewTrack();

  if(recoveryError)return <main className="dream-screen"><section className="dream-card" role="alert"><h1>ยังโหลดความคืบหน้าไม่ได้</h1><p>ข้อมูลเดิมยังอยู่ กรุณาลองรีเฟรชอีกครั้ง</p><button type="button" onClick={()=>window.location.reload()}>ลองอีกครั้ง</button></section></main>;
  return <main className={`dream-screen dream-scene-${scene}${zoneVisit ? " dream-zone-active" : ""}${scene === 9 && intro ? " dream-poster-scene" : ""}${scene === 5 ? " dream-concert" : ""}${scene === 5 && !intro ? " dream-concert-reveal" : ""}${scene === 7 ? " dream-treasurer" : ""}${venueActive ? " m3-venue" : ""}${travelActive ? " m3-travel" : ""}${themeActive ? " m4-theme" : ""}${finished ? " dream-finished" : ""}`} data-layer="environment" data-presentation-mode={presentationMode}>
    <div
      className="scene-backdrop-layer"
      data-layer="backdrop"
      data-backdrop-image={backdropImage}
      aria-hidden="true"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(28, 22, 52, 0.24) 0%, rgba(28, 22, 52, 0.44) 55%, rgba(22, 17, 42, 0.72) 100%), url("${backdropImage}")`,
        backgroundPosition: `center center, ${backdropFocal}`,
      }}
    />
    {venueActive && <VenueEnvironment choice={currentVenue} arrival={Boolean(reactionState && reactionState.advanceScene)}/>} {themeActive && <VenueEnvironment choice={data.planning.venue?.[0]}/>}<header className="dream-header"><span>{process.env.NEXT_PUBLIC_EN66_DEMO_MODE === "1" ? "ENGR66 · เวอร์ชันทดสอบ" : "ENGR66 · คืนรวมรุ่น"}</span><div className="dream-header-right">{persistenceEnabled && saveStatus !== "idle" && (<span className={`dream-sync-pill is-${saveStatus}`} data-save-status={saveStatus} role="status">{saveStatus === "saving" ? "กำลังบันทึก..." : saveStatus === "saved" ? "บันทึกแล้ว" : saveStatus === "conflict" ? (<>{saveMessage} <button type="button" className="dream-sync-action" onClick={() => void reloadLatestDraft()}>โหลดล่าสุด</button></>) : (<>{saveMessage || "บันทึกไม่สำเร็จ"} <button type="button" className="dream-sync-action" onClick={() => { if (lastUnsavedRef.current) { pendingSaveRef.current = lastUnsavedRef.current; void flushSaveQueue(); } }}>ลองใหม่</button></>)}</span>)}{!finished && <PlaybackSpeedOverlay speed={speed} onChange={setSpeed} ariaLabel="ความเร็วเรื่องราว" />}<GameMusicToggle track={musicTrack} />{!finished && <span className="dream-progress-pill">{`${scene+1} / 10`}</span>}</div></header>
    <div className={`dream-layout${!finished ? " dream-layout-staged" : ""}${intro && !finished ? " dream-layout-intro" : ""}`} data-scene-layout={layoutMode}>{!finished && <SceneStage scene={scene} name={name} avatar={currentAvatar} pose={bearPose} npcId={activeNpc} npcMood={reactionState ? "cheer" : "talk"} visualState={visualState} world={sceneWorld} narrative={sceneNarrative} hideWorldProp={venueActive} hideActors={Boolean(scene === 8 || themeActive || isPartyDesignerScene || exploringZones || (!intro && (activeVisualQId === "energy" || activeVisualQId === "food" || activeVisualQId === "catering" || activeVisualQId === "drinks" || activeVisualQId === "venue" || activeVisualQId === "transport" || activeVisualQId === "transport_needs" || activeVisualQId === "area")))}>{intro && introduction}</SceneStage>}
      {finalizing && !finished && !finalizeError && (
        <section className="dream-card" data-layer="question-card" data-finalize-panel="true" role="status" aria-live="polite" style={{ textAlign: "center", paddingBlock: "1.5rem" }}>
          <p className="dream-kicker" style={{ margin: 0 }}>กำลังเปิดหน้าสรุปผล...</p>
        </section>
      )}
      {finalizeError && !finished && (
        <section className="dream-card" data-layer="question-card" data-finalize-panel="true" role="status" aria-live="polite">
          <p className="dream-kicker">ส่งคำตอบไม่สำเร็จ</p>
          <p>{finalizeError}</p>
          <button type="button" className="dream-next" disabled={finalizing} onClick={() => void finalizeCurrentRun()}>
            ลองส่งคำตอบอีกครั้ง →
          </button>
        </section>
      )}
      {(!intro && !reactionState && !finalizing && !finalizeError && (finished || showEncounter || showScenario || showRelationship || (!zoneVisit && pending))) && <section className={`dream-card${isPartyDesignerScene ? " is-party-designer" : ""}`} data-layer="question-card" data-scene-theme={!finished ? sceneTheme(scene) : "postgame"} data-question-id={!intro && !showEncounter && !showScenario && !showRelationship ? pending?.id : undefined} aria-live="polite">{finished ? <PostgameHub data={data} session={session} onSessionChange={setSession} roam={roam} onRoamChange={setRoam} name={name} avatar={currentAvatar} onAvatarChange={setCurrentAvatar} onSave={handlePostgameSave} onReplay={handleReplay} authoritativeScoring={authoritativeScoring} persistenceNotice={persistenceEnabled ? `บันทึกคำตอบที่ยืนยันแล้ว (นับคำตอบล่าสุด 1 ชุดต่อผู้เล่นที่ระบบจำได้) · การเล่นไม่ใช่การยืนยันเข้าร่วมงานจริง${historyTruncated ? " · แสดงความทรงจำล่าสุด 50 รอบ" : ""}` : undefined} /> : <>
        {encounter && showEncounter ? <div className="encounter-story" data-encounter-story="true" data-encounter-id={encounter.id}><h2>เลือกทางทักทาย</h2><div className="dream-options">{encounter.choices.map(choice=><button type="button" key={choice} onClick={()=>{const next=recordEncounter(data,choice,scene,encounter.id);setData(next);queueCheckpointSave(next);setEncounterDone(true);const token=++reactionTokenRef.current;setReactionState({questionId:"entrance",text:encounterReply(choice,encounter.id),advanceScene:false,token});}}>{choice}</button>)}</div></div> : activeScenario && showScenario ? <div className="scenario-story" data-scenario-story="true" data-scenario-id={activeScenario.id}><h2><ThaiText text={activeScenario.prompt} /></h2><div className="dream-options">{activeScenario.choices.map(choice=><button type="button" key={choice} onClick={()=>{const next=recordScenario(data,activeScenario.id,choice);setData(next);queueCheckpointSave(next);const token=++reactionTokenRef.current;setReactionState({questionId:activeScenario.id,text:scenarioReply(activeScenario.id,choice),advanceScene:false,token});}}><ThaiText text={choice} /></button>)}</div></div> : isCombinedScheduleScene ? (
          <CombinedSchedulePlanner
            periodOptions={questions.find(q=>q.id==="period")?.options ?? []}
            daysOptions={questions.find(q=>q.id==="days")?.options ?? []}
            periodSelected={schedulePeriodDraft}
            daysSelected={scheduleDaysDraft}
            onSelectPeriod={value=>{setSchedulePeriodDraft(value);setError("");}}
            onToggleDay={value=>{const daysQ=questions.find(q=>q.id==="days")!;setScheduleDaysDraft(prev=>toggleSelection(daysQ,prev,value));setError("");}}
            error={error}
            onSubmit={submitCombinedSchedule}
          />
        ) : isCombinedTravelScene ? (
          <CombinedTravelPlanner
            transportOptions={questions.find(q=>q.id==="transport")?.options ?? []}
            needsOptions={questions.find(q=>q.id==="transport_needs")?.options ?? []}
            transportSelected={travelModeDraft}
            needsSelected={travelNeedsDraft}
            onSelectTransport={value=>{setTravelModeDraft(value);setError("");}}
            onToggleNeed={value=>{const needsQ=questions.find(q=>q.id==="transport_needs")!;setTravelNeedsDraft(prev=>toggleSelection(needsQ,prev,value));setError("");}}
            error={error}
            onSubmit={submitCombinedTravel}
          />
        ) : isPartyDesignerScene ? (
          <PartyDesignerStudio
            venue={designerVenueDraft}
            theme={designerThemeDraft}
            dress={designerDressDraft}
            venueOptions={questions.find(q=>q.id==="venue")?.options ?? []}
            themePrompt={questions.find(q=>q.id==="theme")?.prompt ?? ""}
            dressPrompt={questions.find(q=>q.id==="dress")?.prompt ?? ""}
            themePopularity={persistenceEnabled ? themePopularity : undefined}
            onChangeVenue={value=>{setDesignerVenueDraft(value);setError("");}}
            onChangeTheme={value=>{setDesignerThemeDraft(value);setError("");}}
            onChangeDress={value=>{setDesignerDressDraft(value);setError("");}}
            error={error}
            onSubmit={submitPartyDesigner}
          />
        ) : isCombinedBudgetScene ? (
          <>
            <h2>งานนี้เราตั้งงบกันเท่าไหร่ดี?</h2>
            <CombinedBudgetPlanner
              comfortOptions={questions.find(q=>q.id==="budget_comfort")?.options ?? []}
              maxOptions={questions.find(q=>q.id==="budget_max")?.options ?? []}
              comfortSelected={budgetComfortDraft}
              maxSelected={budgetMaxDraft}
              labels={labels}
              onSelectComfort={value=>{setBudgetComfortDraft(value);setError("");}}
              onSelectMax={value=>{setBudgetMaxDraft(value);setError("");}}
            />
            {error && <p role="alert">{error}</p>}
            <button
              type="button"
              className="dream-next"
              disabled={!budgetComfortDraft || !budgetMaxDraft || !budgetValid(budgetComfortDraft, budgetMaxDraft)}
              onClick={submitCombinedBudget}
            >
              ยืนยันงบประมาณและไปต่อ
            </button>
          </>
        ) : pending ? <>{!zoneVisit && pending.id !== "energy" && (pending.id === "table_challenge" ? <h2><ThaiText text={`ภารกิจไม่ทันตั้งตัว! ${pending.prompt}`} /></h2> : <h2><ThaiText text={pending.prompt} /></h2>)}{pending.id === "artist_premium" && <p>ศิลปินที่คุณเสนอ: {data.planning.artists?.join(" / ")}</p>}
          {pending.type === "text" ? <>{pending.id === "theme" ? <ThemeControls value={text} onChange={value=>{setText(value);setError("");}} prompt={pending.prompt} popularity={persistenceEnabled ? themePopularity : undefined}/> : pending.id === "dress" ? <DressCodeControls value={text} onChange={value=>{setText(value);setError("");}} prompt={pending.prompt}/> : <>{pending.id === "artists" && <div className="ranking-suggestions" data-popularity-source={persistenceEnabled ? (artistPopularity?.status ?? "loading") : "none"}>{persistenceEnabled ? (artistPopularity?.status === "ok" && artistPopularity.items.length > 0 ? <><h3>แนวโน้มศิลปินที่เพื่อน ๆ เสนอ</h3><p className="dream-hint">ชุดสถิติคงที่ ณ {new Date(artistPopularity.generatedAt).toLocaleDateString("th-TH",{timeZone:"Asia/Bangkok"})} · ผู้ตอบข้อนี้ {artistPopularity.answeredCount} คน</p><ol>{artistPopularity.items.map(item=><li key={item.value}><button type="button" onClick={()=>{setError("");setText(previous=>previous.trim() ? `${previous.trim()}, ${item.value}` : item.value);}}>{item.value} ({item.percentage}% · {item.respondentCount} คน)</button></li>)}</ol></> : <><h3>แนวโน้มศิลปินจากเพื่อน ๆ</h3><p className="dream-hint">ยังไม่มีข้อมูลผลโหวตศิลปินที่เผยแพร่ได้ในขณะนี้ (แสดงผลเมื่อมีชุดสถิติที่ผ่านเกณฑ์เผยแพร่)</p></>) : <><h3>เสนอชื่อศิลปินในฝัน</h3><p className="dream-hint">โหมดทดสอบไม่มีผลโหวตจากเพื่อน · พิมพ์ชื่อศิลปินที่อยากชวนมาได้สูงสุด 3 ชื่อ คั่นด้วยเครื่องหมายจุลภาค</p></>}</div>}<textarea aria-label={pending.prompt} maxLength={300} value={text} onChange={e=>{setText(e.target.value);setError("");}} /></>}{pending.id === "artists" && <ArtistLineup artists={text.split(/[,，]/).map(v=>v.trim()).filter(Boolean)} onChange={artists=>{setText(artists.join(", "));setError("");}} />}</> : <>{pending.id === "food" ? <FoodMenuControls options={available} selected={selection} onToggle={option=>{setError("");setSelection(previous=>previous.includes(option) ? previous.filter(value=>value!==option) : [...previous,option]);}} /> : pending.id === "energy" ? <div className="unified-activity-controls">
            <EnergyTickets options={available} selected={selection} hideStations onToggle={toggleActivity} />
            <EnergyStationControls options={available} selected={selection} onToggle={toggleActivity} />
            {replayMode && <p className="dream-hint">ตั๋วใช้เฉพาะรอบนี้ คำตอบเดิมจะยังอยู่</p>}
          </div> : (pending.id === "venue" || pending.id === "transport") ? <VenuePlanner kind={pending.id} options={available} selected={selection} onSelect={option=>{setError("");setSelection([option]);}} /> : (pending.id === "drinks" || pending.id === "genres" || pending.id === "performance" || pending.id === "budget_comfort" || pending.id === "budget_max" || pending.id === "priorities") ? <PartyInteraction kind={pending.id} options={available} selected={selection} comfortable={data.planning.budget_comfort?.[0]} labels={labels} exclusive={exclusiveOptions[pending.id]} max={pending.type === "multi" ? pending.max : undefined} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : <div className={`dream-options interaction-${pending.id}`}>{available.map(option=><button key={option} aria-pressed={selection.includes(option)} disabled={pending.type === "multi" && !selection.includes(option) && selection.length >= (pending.max ?? Infinity) && !(exclusiveOptions[pending.id] ?? []).includes(option)} onClick={()=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}}><ThaiText text={labels[option] ?? option} /></button>)}</div>}</>}
          {!zoneVisit && pending.type === "multi" && pending.id !== "energy" && <p className="dream-hint">{pending.max ? `คุณเลือกได้สูงสุด ${pending.max} ตัวเลือก · คุณเลือกแล้ว ${selection.length}` : `เลือกได้มากกว่า 1 ข้อ · คุณเลือกแล้ว ${selection.length}`}</p>}{error && <p role="alert">{error}</p>}
          {!zoneVisit && <button className="dream-next" disabled={!pending.optional && (pending.type === "text" ? !text.trim() : selection.length===0)} onClick={submit}>ยืนยัน →</button>}</> : null}
      </>}{!finished && !intro && !reactionState && !showEncounter && !showScenario && !showRelationship && !zoneVisit && pending && lastAnswered && <div className="question-prev-row"><PreviousAnswerButton onClick={editPrevious} /></div>}</section>}</div>
    {showSharedFooter && (
      <footer
        className="dream-shell-footer"
        data-shared-footer="true"
        data-narrative-controls={intro ? "true" : undefined}
        data-reaction-recovery={!intro && showPausedRecovery ? "true" : undefined}
      >
        <div className="dream-playback narrative-control-bar">
          <div className="narrative-control-slot is-left">
            {intro && prevSceneLastAnswered && <PreviousAnswerButton onClick={() => editQuestion(prevSceneLastAnswered)} />}
          </div>
          <div className="narrative-control-slot is-center">
            <PlaybackToggleButton paused={paused} onToggle={() => setPaused((value) => !value)} />
          </div>
          <div className="narrative-control-slot is-right">
            <button
              type="button"
              className="narrative-compact-btn narrative-next-btn"
              onClick={() => {
                if (intro) {
                  setIntro(false);
                } else if (reactionState) {
                  advanceReactionOnce(reactionState);
                } else {
                  nextScene();
                }
              }}
            >
              <span>ต่อไป</span> <span>→</span>
            </button>
          </div>
        </div>
      </footer>
    )}
  </main>;
}
