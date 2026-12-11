"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { questionLeadIn, reactionDurationMs, sceneIntroBeats, responseDialogue, shouldShowReaction, type StoryBeat } from "./story-dialogue";
import { CinematicBeatPlayer } from "./cinematic-beat-player";
import { PartyInteraction, DressCodeControls, ArtistLineup, EnergyTickets, EnergyStationControls } from "./party-interactions";
import { ThemeControls } from "./theme-controls";
import { AreaHighlightMap, VenuePlanner } from "./venue-planner";
import { CateringFormatPreview, FoodMenuControls, FoodPlate } from "./food-plate";
import { resolveTravelVisual, resolveVenueEnvironment, TravelEnvironment, VenueEnvironment, VenuePreviewShowcase } from "./travel-scene";
import { needsPausedRecovery, PlaybackSpeedOverlay, PlaybackToggleButton, PreviousAnswerButton } from "./playback-controls";
import { SpeechBubble } from "./speech-bubble";
import { ThaiText } from "./thai-text";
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
import type { ScoringV21Result } from "./persona-scoring-v2";
import type { PublicPopularityResponse } from "../server/popularity";
import { speakerToNpcId, type NpcId } from "./npc-sprites";
import { answerQuestion, chooseEncounters, shouldOfferEncounter, initialDream, questions, sceneClock, sceneNames, recordEncounter, recordGreeting, sampleRankings, visitZone, chooseZoneAction, toggleSelection, exclusiveOptions, farewellCallback, priorityCallback, entranceCallback, partnerCallback, reopenAnswer, canAutoContinue, deriveEnding, deriveMission, nextQuestion, replayQuestion, startReplay, generatePlaythroughSeed, zoneFriendCallback, deriveFriendships, deriveFriendArc, deriveEncounterConsequence, relationshipOptions, chooseRelationship, zoneFriends, type DreamState, type ZoneFriend } from "./dream";
import { createPacer, type Speed } from "./pacing";
import "../shared/en66-theme.css";
import "./dream.css";

const labels:Record<string,string> = {"300":"ไม่เกิน 300 บาท","500":"301–500 บาท","700":"501–700 บาท","1000":"701–1,000 บาท","1500":"1,001–1,500 บาท","2000":"1,501–2,000 บาท","2001+":"มากกว่า 2,000 บาท","decline":"ไม่สะดวกตอบ"};
const interactionNames:Record<string,string> = {days:"ปฏิทินวันว่าง",venue:"เลือกประเภทสถานที่",area:"แผนที่พื้นที่",dress:"เลือกแนวการแต่งกาย",food:"จัดจานในฝันของคุณ",drinks:"เมนูเครื่องดื่ม",zones:"แผนที่สำรวจงาน",energy:"คืนนี้อยากทำอะไรที่สุด?",priorities:"สิ่งสำคัญที่คุณอยากเก็บไว้"};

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

function findResumeScene(state: DreamState, isReplay: boolean): number {
  if (isReplay) return 0;
  const emptySkips = new Set<string>();
  for (let s = 0; s < 10; s++) {
    if (nextQuestion(s, state, emptySkips)) return s;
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
  const [scene,setScene] = useState<number>(() => (initialFinished ? 9 : initialPersistedRun?.state.checkpoint?.scene ?? (initialPersistedRun ? findResumeScene(initialRestored, initialIsReplay) : 0)));
  const [replayMode,setReplayMode] = useState<boolean>(() => initialIsReplay);
  const [replayExplorationDone,setReplayExplorationDone] = useState(()=>initialPersistedRun?.state.checkpoint?.replayExplorationDone ?? false);
  const [replayEnergyDone,setReplayEnergyDone] = useState(()=>initialPersistedRun?.state.checkpoint?.replayEnergyDone ?? false);
  const [replayTickets,setReplayTickets] = useState<string[]>(()=>initialPersistedRun?.state.fictionalEnergy ?? []);
  const [encounterSeed,setEncounterSeed] = useState<number>(() => initialPersistedRun?.seed ?? generatePlaythroughSeed());
  const [intro,setIntro] = useState<boolean>(() => !initialFinished && !initialPersistedRun?.state.checkpoint && !(initialPersistedRun && Object.keys(initialPersistedRun.state.answers ?? {}).length > 0 && !initialIsReplay));
  const [encounterDone,setEncounterDone] = useState(()=>initialPersistedRun?.state.checkpoint?.encounterDone ?? false);
  const [relationshipDone,setRelationshipDone] = useState(()=>initialPersistedRun?.state.checkpoint?.relationshipDone ?? false);
  const [relationshipFriendId,setRelationshipFriendId] = useState<ZoneFriend["id"]|null>(null);
  const [entranceStep,setEntranceStep] = useState<"person"|"greeting">("person");
  const [selection,setSelection] = useState<string[]>([]);
  const [skippedQuestions,setSkippedQuestions] = useState<Set<string>>(()=>new Set());
  const [text,setText] = useState("");
  const [error,setError] = useState("");
  const [zoneVisit,setZoneVisit] = useState<string|null>(null);
  const [finished,setFinished] = useState<boolean>(() => initialFinished);
  const [session,setSession] = useState(() => initialMemories);
  const [roam,setRoam] = useState(initialDream);
  const [paused,setPaused] = useState(false);
  const [speed,setSpeed] = useState<Speed>(1);
  const [encounterDraft,setEncounterDraft] = useState("");
  const [reactionState,setReactionState] = useState<{ questionId:string; text:string; advanceScene:boolean; token:number }|null>(null);
  const [authoritativeScoring, setAuthoritativeScoring] = useState<ScoringV21Result | null>(() => initialPersistedResult?.scoring ?? null);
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
      pendingSaveRef.current = { data: nextData, avatar: nextAvatar, seed: nextSeed, fictionalEnergy,checkpoint:{scene,encounterDone,relationshipDone,replayExplorationDone,replayEnergyDone},photos:session.currentRunPhotos.map(photo=>photo.avatar) };
      void flushSaveQueue();
    },
    [persistenceEnabled, recoveryError, currentAvatar, encounterSeed, replayMode, replayTickets, scene, encounterDone, relationshipDone, replayExplorationDone, replayEnergyDone, session.currentRunPhotos, flushSaveQueue],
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
      setCurrentAvatar(latest.avatar);
      setEncounterSeed(latest.seed);
      setScene(latest.state.checkpoint?.scene ?? findResumeScene(restored, Boolean(latest.state.isReplay)));
      setEncounterDone(latest.state.checkpoint?.encounterDone ?? false);
      setRelationshipDone(latest.state.checkpoint?.relationshipDone ?? false);
      setReplayExplorationDone(latest.state.checkpoint?.replayExplorationDone ?? false);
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
      setSession((previous) => collectRun(previous, data, encounterSeed));
      setFinished(true);
      return;
    }
    setFinalizing(true);
    setFinalizeError("");
    try {
      if (!finalizationAttemptRef.current) {
        pendingSaveRef.current = { data, avatar: currentAvatar, seed: encounterSeed, fictionalEnergy:replayMode && replayTickets.length ? replayTickets : undefined,checkpoint:{scene,encounterDone,relationshipDone,replayExplorationDone,replayEnergyDone},photos:session.currentRunPhotos.map(photo=>photo.avatar) };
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
  }, [persistenceEnabled, data, currentAvatar, encounterSeed, replayMode, replayTickets, scene, encounterDone, relationshipDone, replayExplorationDone, replayEnergyDone, session.currentRunPhotos, flushSaveQueue]);

  const encounter = chooseEncounters(encounterSeed,data).find(item=>item.scene===scene);
  const pending = replayMode ? replayQuestion(scene,replayEnergyDone) : nextQuestion(scene,data,skippedQuestions);
  const replayExploring = replayMode && scene === 4 && !replayExplorationDone;
  const availableFriends=deriveFriendships(data).filter(friend=>friend.status === "shared" || friend.status === "quiet");
  const relationshipFriend=availableFriends.find(friend=>friend.id === relationshipFriendId) ?? availableFriends[0];
  const showRelationship=scene === 6 && !relationshipDone && Boolean(relationshipFriend);
  const showEncounter = Boolean(encounter && shouldOfferEncounter(encounterSeed,scene) && !encounterDone && !showRelationship);

  useEffect(() => {
    if (!persistenceEnabled || finished) return;
    if (pending?.id === "theme") {
      void localPlayer.popularity("themes").then(setThemePopularity).catch(() => {});
    } else if (pending?.id === "artists") {
      void localPlayer.popularity("artists").then(setArtistPopularity).catch(() => {});
    }
  }, [persistenceEnabled, finished, pending?.id]);

  const nextScene = useCallback(()=>{
    continueRef.current?.cancel();
    reactionPacerRef.current?.cancel();
    setReactionState(null);
    setEncounterDraft("");
    if(scene===9){void finalizeCurrentRun();return;}
    setScene(scene+1);setIntro(true);setEncounterDone(false);setRelationshipDone(false);setRelationshipFriendId(null);setEntranceStep("person");setSelection([]);setText("");setError("");setZoneVisit(null);
  },[scene,finalizeCurrentRun]);
  function submit() {
    if (!pending || reactionState) return;
    if (replayMode && pending.id === "energy") {
      setReplayTickets([...selection]);
      queueCheckpointSave(data,currentAvatar,encounterSeed,[...selection]);
      setReplayEnergyDone(true);
      setSelection([]);
      const token = ++reactionTokenRef.current;
      setReactionState({ questionId: "energy", text: "พิธีกร: ได้ลิสต์กิจกรรมรอบนี้แล้ว ไปต่อกันเลย!", advanceScene: true, token });
      return;
    }
    const values = pending.type === "text" ? (pending.id === "artists" ? text.split(/[,，]/).map(v=>v.trim()).filter(Boolean) : text.trim() ? [text.trim()] : []) : selection;
    const next=answerQuestion(data,pending,values);
    if(!next){setError(pending.id === "budget_max" ? "งบสูงสุดต้องไม่น้อยกว่างบที่สบายใจ" : pending.id === "artists" ? "คุณเลือกศิลปินได้ไม่เกิน 3 ชื่อ และแต่ละชื่อต้องไม่ซ้ำกัน" : "คุณตรวจสอบจำนวนและตัวเลือกอีกครั้ง");return;}
    const nextInScene = nextQuestion(scene, next, skippedQuestions);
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

  const autoContinue = !reactionState && !finalizing && !finalizeError && canAutoContinue({intro,encounterPending:showEncounter || showRelationship,questionPending:Boolean(pending) || replayExploring,finished});
  useEffect(()=>{
    if (!autoContinue) return;
    // No control-only completion screen: advance directly to next scene cleanly (pause-safe)
    const active=createPacer(nextScene);
    continueRef.current=active;
    active.schedule(650, playback.current.speed);
    if (playback.current.paused) active.pause();
    return ()=>{active.cancel();if(continueRef.current===active)continueRef.current=null;};
  },[autoContinue,nextScene]);

  const lastAnswered = !replayMode && [...questions].reverse().find(item=>item.scene===scene && item.id in data.planning);
  const prevSceneLastAnswered = !replayMode && scene > 0 && [...questions].reverse().find(item=>item.scene===scene-1 && item.id in data.planning);
  function editQuestion(target: typeof questions[number]) {
    reactionPacerRef.current?.cancel();
    continueRef.current?.cancel();
    setReactionState(null);
    const previous=data.planning[target.id] ?? [];
    setScene(target.scene);
    setIntro(false);
    setEncounterDone(true);
    setRelationshipDone(true);
    setSelection(target.type === "text" ? [] : previous);
    setText(target.type === "text" ? previous.join(", ") : "");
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
    const returning = Boolean(previousZone.current && !zoneVisit && pending?.id === "zones");
    previousZone.current = zoneVisit;
    const target = zoneVisit ? document.querySelector(".zone-experience") : returning ? document.querySelector(".exploration-hub") : null;
    if (target) window.scrollTo(0,Math.max(0,window.scrollY + target.getBoundingClientRect().top - 12));
    else window.scrollTo(0,0);
  },[scene,intro,showEncounter,pending?.id,zoneVisit]);
  const activeVisualQId = reactionState ? reactionState.questionId : pending?.id;
  const currentPeriod = activeVisualQId === "period" && !reactionState ? selection[0] : data.planning.period?.[0];
  const currentDays = activeVisualQId === "days" && !reactionState ? selection : data.planning.days;
  const currentTheme = activeVisualQId === "theme" && !reactionState ? text : data.planning.theme?.[0];
  const currentFood = activeVisualQId === "food" && !reactionState ? selection : data.planning.food;
  const currentDrinks = activeVisualQId === "drinks" && !reactionState ? selection : data.planning.drinks;
  const currentEnergy = replayMode ? (activeVisualQId === "energy" && !reactionState ? selection : replayTickets) : activeVisualQId === "energy" && !reactionState ? selection : data.planning.energy;
  const currentGenres = activeVisualQId === "genres" && !reactionState ? selection : data.planning.genres;
  const currentPerf = activeVisualQId === "performance" && !reactionState ? selection[0] : data.planning.performance?.[0];
  const currentTransport = activeVisualQId === "transport" && !reactionState ? selection[0] : data.planning.transport?.[0];
  const currentVenue = activeVisualQId === "venue" && !reactionState ? selection[0] : data.planning.venue?.[0];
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
    energy: currentEnergy,
    visitedZones: data.story.visitedZones,
    endingTitle: scene === 8 ? deriveEnding(data).title : undefined,
  };
  const bearPose:BearPose = scene === 2 ? (intro || showEncounter ? "wave" : "talk") : scene === 3 ? (activeVisualQId === "drinks" ? "drink" : activeVisualQId === "food" || activeVisualQId === "catering" ? "eat" : "talk") : scene === 4 ? (zoneVisit === "Dance Floor" ? "dance" : zoneVisit === "Chill Zone" ? "sit" : zoneVisit ? "cheer" : "walk") : scene === 6 ? (currentEnergy?.includes("นั่งพัก") ? "sit" : activeVisualQId === "energy" || showRelationship ? "cheer" : "think") : scene === 8 ? "wave" : "stand";
  const activeZoneFriend = zoneVisit ? zoneFriends.find(f => f.zone === zoneVisit)?.id : null;
  const activeNpc:NpcId|null = finished ? null : scene === 2 ? "friendA" : scene === 3 ? "khao" : scene === 4 ? (activeZoneFriend ?? "friendA") : scene === 6 ? (relationshipFriend?.id ?? "ton") : scene === 8 ? (availableFriends[0]?.id ?? "friendA") : null;
  const exploringZones = !intro && !finished && !reactionState && !showEncounter && !showRelationship && (pending?.id === "zones" || replayExploring);
  const zoneWorld = exploringZones ? <ExplorationMap options={pending?.id === "zones" ? available : questions.find(item=>item.id === "zones")?.options ?? []} selected={replayExploring ? [] : selection} visited={data.story.visitedZones} actions={data.story.zoneActions} active={zoneVisit} avatar={currentAvatar} paused={paused} speed={speed} onPausedChange={setPaused} onPhoto={avatar=>setSession(previous=>collectPhoto(previous,avatar))} allowPreferences={!replayExploring} hidePreferenceButtons onVisit={zone=>{setZoneVisit(zone);const next=visitZone(data,zone);setData(next);queueCheckpointSave(next);}} onReturn={()=>setZoneVisit(null)} onAction={(zone,action)=>{const next=chooseZoneAction(data,zone,action);setData(next);queueCheckpointSave(next);}} onToggle={option=>{if(pending?.id === "zones")setSelection(previous=>toggleSelection(pending,previous,option));}} /> : null;
  const activeVisualOptions = questions.find(item=>item.id === activeVisualQId)?.options ?? available;
  // Layer 2 (Scene Elements): Preserved interactive previews for both draft Question Mode and committed Reaction Transition Mode.
  const sceneWorld = scene === 0 && intro && !finished ? <PlanningNotification/> : scene === 8 && !finished ? <><FarewellGallery state={data} paused={paused} speed={speed} instant={!intro} runPhotos={session.currentRunPhotos} closing={activeVisualQId === "closing" && !reactionState ? selection : data.planning.closing}/>{activeVisualQId === "closing" && <ClosingStageVisual selected={reactionState ? (data.planning.closing ?? []) : selection}/>}</> : scene === 7 && !intro && !finished && !showEncounter && !showRelationship ? <BudgetDesk comfortable={data.planning.budget_comfort?.[0]} maximum={data.planning.budget_max?.[0]} draft={!reactionState && (pending?.id === "budget_comfort" || pending?.id === "budget_max") ? selection[0] : undefined} labels={labels} extras={activeVisualQId === "extras" && !reactionState ? selection : data.planning.extras} priorities={activeVisualQId === "priorities" && !reactionState ? selection : data.planning.priorities} artistPremium={activeVisualQId === "artist_premium" && !reactionState ? selection[0] : data.planning.artist_premium?.[0]} artists={data.planning.artists}/> : zoneWorld ?? (!intro && !finished && !showEncounter && !showRelationship && activeVisualQId
    ? activeVisualQId === "period"
      ? <CalendarSummaryVisual kind="period" options={activeVisualOptions} selected={reactionState ? (data.planning.period ?? []) : selection} confirmed={Boolean(reactionState)} />
      : activeVisualQId === "days"
        ? <CalendarSummaryVisual kind="days" options={activeVisualOptions} selected={reactionState ? (data.planning.days ?? []) : selection} confirmed={Boolean(reactionState)} />
        : activeVisualQId === "venue" ? <VenuePreviewShowcase choice={currentVenue} /> : activeVisualQId === "partner" ? <PartnerStageVisual choice={reactionState ? data.planning.partner?.[0] : selection[0]} /> : activeVisualQId === "transport_needs" ? <TravelEnvironment choice={data.planning.transport?.[0]} needs={reactionState ? (data.planning.transport_needs ?? []) : selection} avatar={currentAvatar}/> : activeVisualQId === "area" ? <AreaHighlightMap selected={reactionState ? (data.planning.area ?? []) : selection} /> : (activeVisualQId === "genres" || activeVisualQId === "performance" || activeVisualQId === "artists") ? <ConcertEnvironment genres={currentGenres} performance={currentPerf} artists={(!reactionState && pending?.id === "artists" ? text.split(/[,，]/).map(value=>value.trim()).filter(Boolean) : data.planning.artists ?? [])}/> : activeVisualQId === "energy" ? <EnergyTickets options={activeVisualOptions} selected={currentEnergy ?? []} hideStations onToggle={option=>{if(!pending || reactionState)return;setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : activeVisualQId === "food" ? <FoodPlate options={activeVisualOptions} selected={currentFood ?? []} avatar={currentAvatar} hideMenu onToggle={option=>{if(reactionState)return;setError("");setSelection(previous=>previous.includes(option) ? previous.filter(value=>value!==option) : [...previous,option]);}} /> : activeVisualQId === "catering" ? <CateringFormatPreview choice={reactionState ? data.planning.catering?.[0] : selection[0]} /> : activeVisualQId === "drinks" ? <BeverageCounter selected={currentDrinks ?? []} avatar={currentAvatar}/> : activeVisualQId === "transport" ? <TravelEnvironment choice={currentTransport} avatar={currentAvatar}/> : null
    : null);
  const venueActive = !intro && !finished && !showEncounter && !showRelationship && activeVisualQId === "venue";
  const themeActive = scene === 2 && !intro && !finished && !showEncounter && activeVisualQId === "theme";
  const travelActive = !intro && !finished && !showEncounter && !showRelationship && activeVisualQId === "transport";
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
      {scene === 0 && pending?.id === "period" && !activeDraftSelected && <PlanningNotification />}
      {encounter && showEncounter ? (
        encounter.id === "entrance" && entranceStep !== "person" ? (
          <SpeechBubble speaker="เพื่อน A" npcId="friendA" text="คุณเห็นเพื่อนที่นึกถึงแล้ว จะทักทายอย่างไร?" />
        ) : (
          <SpeechBubble speaker="เพื่อนร่วมทาง" npcId={activeNpc ?? "friendA"} text={encounter.prompt} />
        )
      ) : showRelationship && relationshipFriend ? (
        <SpeechBubble speaker={relationshipFriend.name} npcId={relationshipFriend.id} text="ลองชวนคุยต่อกับเพื่อนคนนี้ได้ตามสบาย หรือข้ามไปได้ทุกเมื่อ" />
      ) : pending && pending.id !== "venue" && pending.id !== "transport" && pending.id !== "energy" && leadIn ? (
        <SpeechBubble speaker={leadIn.speaker} npcId={speakerToNpcId(leadIn.speaker)} text={leadIn.text} quoted />
      ) : null}
    </>
  );
  const layoutMode = finished ? "finished" : intro ? "intro" : reactionState ? "centered" : pending?.id === "period" ? "centered" : (sceneWorld || venueActive || themeActive || travelActive) ? "split" : "centered";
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
  const isDepartureEncounter = Boolean(encounter && scene === 1);
  function confirmDepartureEncounter() {
    if (!encounter || !encounterDraft) return;
    const next = recordEncounter(data, encounterDraft, scene, encounter.id);
    setData(next);
    queueCheckpointSave(next);
    setEncounterDraft("");
    setEncounterDone(true);
  }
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
        setReplayExplorationDone(false);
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
        setEncounterDraft("");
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
    setReplayExplorationDone(false);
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
    setEncounterDraft("");
    setFinished(false);
  }
  const sceneMeta = sceneCompositionConfig[scene] ?? sceneCompositionConfig[0];
  const travelBackdropActive = scene === 1 && !intro && !finished && !showEncounter && !showRelationship && (activeVisualQId === "transport" || activeVisualQId === "transport_needs");
  const activeTravelSpec = travelBackdropActive
    ? resolveTravelVisual(activeVisualQId === "transport" ? currentTransport : data.planning.transport?.[0])
    : null;
  const venueBackdropSrc = venueActive ? resolveVenueEnvironment(currentVenue) : themeActive ? resolveVenueEnvironment(data.planning.venue?.[0]) : null;
  const backdropImage = venueBackdropSrc
    ?? activeTravelSpec?.backgroundImage
    ?? (scene === 5 && !intro ? "/images/phase3/scene-stage-floor-v1.png" : sceneMeta.backgroundImage);
  const backdropFocal = venueBackdropSrc
    ? "center center"
    : activeTravelSpec?.focalPosition
      ?? (scene === 5 && !intro ? "center 44%" : sceneMeta.focalPosition);
  const showSharedFooter = !finished && !zoneVisit && (intro || showPausedRecovery);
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
    {venueActive && <VenueEnvironment choice={currentVenue} arrival={Boolean(reactionState && reactionState.advanceScene)}/>} {themeActive && <VenueEnvironment choice={data.planning.venue?.[0]}/>}<header className="dream-header"><span>EN66 · คืนรวมรุ่น</span><div className="dream-header-right">{persistenceEnabled && saveStatus !== "idle" && (<span className={`dream-sync-pill is-${saveStatus}`} data-save-status={saveStatus} role="status">{saveStatus === "saving" ? "กำลังบันทึก..." : saveStatus === "saved" ? "บันทึกแล้ว" : saveStatus === "conflict" ? (<>{saveMessage} <button type="button" className="dream-sync-action" onClick={() => void reloadLatestDraft()}>โหลดล่าสุด</button></>) : (<>{saveMessage || "บันทึกไม่สำเร็จ"} <button type="button" className="dream-sync-action" onClick={() => { if (lastUnsavedRef.current) { pendingSaveRef.current = lastUnsavedRef.current; void flushSaveQueue(); } }}>ลองใหม่</button></>)}</span>)}{!finished && <PlaybackSpeedOverlay speed={speed} onChange={setSpeed} ariaLabel="ความเร็วเรื่องราว" />}<span className="dream-progress-pill">{finished ? "จบฉบับทดลอง" : `${scene+1} / 10`}</span></div></header>
    <div className={`dream-layout${!finished ? " dream-layout-staged" : ""}${intro && !finished ? " dream-layout-intro" : ""}`} data-scene-layout={layoutMode}>{!finished && <SceneStage scene={scene} name={name} avatar={currentAvatar} pose={bearPose} npcId={activeNpc} npcMood={reactionState ? "cheer" : "talk"} visualState={visualState} world={sceneWorld} narrative={sceneNarrative} hideWorldProp={venueActive} hideActors={Boolean(scene === 8 || themeActive || exploringZones || (!intro && (activeVisualQId === "energy" || activeVisualQId === "food" || activeVisualQId === "catering" || activeVisualQId === "drinks" || activeVisualQId === "venue" || activeVisualQId === "transport" || activeVisualQId === "area")))}>{intro && introduction}</SceneStage>}
      {(finalizing || finalizeError) && !finished && (
        <section className="dream-card" data-layer="question-card" data-finalize-panel="true" role="status" aria-live="polite">
          <p className="dream-kicker">{finalizing ? "กำลังส่งคำตอบและคำนวณผล..." : "ส่งคำตอบไม่สำเร็จ"}</p>
          <p>{finalizing ? "กำลังบันทึกคำตอบสุดท้ายลงฐานข้อมูลและคำนวณบุคลิกของคุณ" : finalizeError}</p>
          {finalizeError && (
            <button type="button" className="dream-next" disabled={finalizing} onClick={() => void finalizeCurrentRun()}>
              ลองส่งคำตอบอีกครั้ง →
            </button>
          )}
        </section>
      )}
      {(!intro && !reactionState && !finalizing && !finalizeError && (finished || showEncounter || showRelationship || replayExploring || pending)) && <section className="dream-card" data-layer="question-card" data-scene-theme={!finished ? sceneTheme(scene) : "postgame"} data-question-id={!intro && !showEncounter && !showRelationship ? pending?.id : undefined} aria-live="polite">{finished ? <PostgameHub data={data} session={session} onSessionChange={setSession} roam={roam} onRoamChange={setRoam} name={name} avatar={currentAvatar} onAvatarChange={setCurrentAvatar} onSave={handlePostgameSave} onReplay={handleReplay} authoritativeScoring={authoritativeScoring} persistenceNotice={persistenceEnabled ? `บันทึกคำตอบที่ยืนยันแล้ว (นับคำตอบล่าสุด 1 ชุดต่อผู้เล่นที่ระบบจำได้) · การเล่นไม่ใช่การยืนยันเข้าร่วมงานจริง${historyTruncated ? " · แสดงความทรงจำล่าสุด 50 รอบ" : ""}` : undefined} /> : <>
        <p className="dream-kicker">{sceneNames[scene]}</p>
        {encounter && showEncounter ? <div className="encounter-story" data-encounter-story="true" data-encounter-id={encounter.id}>{encounter.id === "entrance" && entranceStep !== "person" ? <><div className="encounter-avatar"><AvatarRenderer config={{...currentAvatar,fur:"cream",outfit:"casual",expression:"smile",accessory:"none"}} pose="wave" /></div><div className="dream-options">{["โบกมือทักทาย","เดินเข้าไปคุย","ยิ้มให้จากตรงนี้"].map(greeting=><button key={greeting} aria-pressed={encounterDraft === greeting} onClick={()=>{const next=recordGreeting(data,"casual",greeting);setData(next);queueCheckpointSave(next);setEncounterDone(true);}}>{greeting}</button>)}</div></> : isDepartureEncounter ? <><div className="dream-options">{encounter.choices.map(choice=><button type="button" key={choice} aria-pressed={encounterDraft === choice} onClick={()=>setEncounterDraft(choice)}>{choice}</button>)}</div><button type="button" className="dream-next" disabled={!encounterDraft} onClick={confirmDepartureEncounter}>ยืนยัน →</button></> : <div className="dream-options">{encounter.choices.map(choice=><button key={choice} onClick={()=>{const next=recordEncounter(data,choice,scene,encounter.id);setData(next);queueCheckpointSave(next);if(encounter.id === "entrance" && choice!=="อาหารก่อนเลย") setEntranceStep("greeting"); else setEncounterDone(true);}}>{choice}</button>)}</div>}{!isDepartureEncounter && <button type="button" className="encounter-skip" onClick={()=>{setEncounterDone(true);}}>ข้ามเรื่องนี้</button>}</div> : showRelationship && relationshipFriend ? <><h2>{`เรื่องต่อกับ ${relationshipFriend.name}`}</h2>{availableFriends.length>1 && <div className="dream-options" aria-label="เลือกเพื่อน">{availableFriends.map(friend=><button type="button" key={friend.id} aria-pressed={relationshipFriend.id === friend.id} onClick={()=>setRelationshipFriendId(friend.id)}>{friend.name}</button>)}</div>}<div className="dream-options">{relationshipOptions(data).map(option=><button type="button" key={option.kind} onClick={()=>{const next=chooseRelationship(data,relationshipFriend.id,option.kind);setData(next);queueCheckpointSave(next);setRelationshipDone(true);}}>{option.label}</button>)}</div><button type="button" onClick={()=>setRelationshipDone(true)}>ข้ามเรื่องนี้</button></> : replayExploring ? <><h2>แวะสำรวจอีกครั้ง</h2><p>การเดินเล่นรอบนี้ไม่เปลี่ยนความเห็นที่คุณตอบไว้</p>{!zoneVisit && <button type="button" className="dream-next" onClick={()=>setReplayExplorationDone(true)}>สำรวจเสร็จแล้ว</button>}</> : pending ? <>{!zoneVisit && pending.id !== "energy" && <h2><ThaiText text={pending.prompt} /></h2>}{pending.id === "artist_premium" && <p>ศิลปินที่คุณเสนอ: {data.planning.artists?.join(" / ")}</p>}
          {pending.type === "text" ? <>{pending.id === "theme" ? <ThemeControls value={text} onChange={value=>{setText(value);setError("");}} prompt={pending.prompt} popularity={persistenceEnabled ? themePopularity : undefined}/> : pending.id === "dress" ? <DressCodeControls value={text} onChange={value=>{setText(value);setError("");}} prompt={pending.prompt}/> : <>{pending.id === "artists" && <div className="ranking-suggestions" data-popularity-source={persistenceEnabled ? (artistPopularity?.status ?? "loading") : "sample"}><h3>เพื่อน ๆ คุณสนใจสิ่งนี้</h3>{persistenceEnabled ? (artistPopularity?.status === "ok" && artistPopularity.items.length > 0 ? <><p className="dream-hint">ชุดสถิติคงที่ ณ {new Date(artistPopularity.generatedAt).toLocaleDateString("th-TH",{timeZone:"Asia/Bangkok"})} · ผู้ตอบข้อนี้ {artistPopularity.answeredCount} คน</p><ol>{artistPopularity.items.map(item=><li key={item.value}><button type="button" onClick={()=>{setError("");setText(previous=>previous.trim() ? `${previous.trim()}, ${item.value}` : item.value);}}>{item.value} ({item.percentage}% · {item.respondentCount} คน)</button></li>)}</ol></> : <p className="dream-hint">ยังไม่มีข้อมูลเพียงพอ (แสดงแนวโน้มเมื่อมีผู้ตอบครบ {artistPopularity?.minRespondents ?? 5} คนขึ้นไป)</p>) : <><p className="dream-hint">ข้อมูลตัวอย่างเพื่อสาธิตเท่านั้น ไม่ใช่ผลตอบจากเพื่อนหรือผลโหวตจริง</p><ol>{sampleRankings.artists.items.map(item=><li key={item.value}><button type="button" onClick={()=>{setError("");setText(previous=>previous.trim() ? `${previous.trim()}, ${item.value}` : item.value);}}>{item.value}</button></li>)}</ol></>}</div>}<textarea aria-label={pending.prompt} maxLength={300} value={text} onChange={e=>{setText(e.target.value);setError("");}} /></>}{pending.id === "artists" && <ArtistLineup artists={text.split(/[,，]/).map(v=>v.trim()).filter(Boolean)} onChange={artists=>{setText(artists.join(", "));setError("");}} />}</> : <>{!zoneVisit && pending.id !== "energy" && interactionNames[pending.id] && <p className="interaction-label">{interactionNames[pending.id]}</p>}{pending.id === "food" ? <FoodMenuControls options={available} selected={selection} onToggle={option=>{setError("");setSelection(previous=>previous.includes(option) ? previous.filter(value=>value!==option) : [...previous,option]);}} /> : pending.id === "energy" ? <EnergyStationControls options={available} selected={selection} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : pending.id === "zones" ? (!zoneVisit && <div className="dream-options zone-preferences" aria-label="โซนที่คุณสนใจ">{available.map(zone=><button type="button" key={zone} aria-pressed={selection.includes(zone)} onClick={()=>{setError("");setSelection(previous=>toggleSelection(pending,previous,zone));}}><ThaiText text={zone} /></button>)}</div>) : (pending.id === "venue" || pending.id === "transport") ? <VenuePlanner kind={pending.id} options={available} selected={selection} onSelect={option=>{setError("");setSelection([option]);}} /> : (pending.id === "drinks" || pending.id === "genres" || pending.id === "performance" || pending.id === "budget_comfort" || pending.id === "budget_max" || pending.id === "priorities") ? <PartyInteraction kind={pending.id} options={available} selected={selection} comfortable={data.planning.budget_comfort?.[0]} labels={labels} exclusive={exclusiveOptions[pending.id]} max={pending.type === "multi" ? pending.max : undefined} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : <div className={`dream-options interaction-${pending.id}`}>{available.map(option=><button key={option} aria-pressed={selection.includes(option)} disabled={pending.type === "multi" && !selection.includes(option) && selection.length >= (pending.max ?? Infinity) && !(exclusiveOptions[pending.id] ?? []).includes(option)} onClick={()=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}}><ThaiText text={labels[option] ?? option} /></button>)}</div>}</>}
          {!zoneVisit && pending.type === "multi" && pending.id !== "energy" && <p className="dream-hint">คุณเลือกได้สูงสุด {pending.max} ตัวเลือก · คุณเลือกแล้ว {selection.length}</p>}{error && <p role="alert">{error}</p>}
          {!zoneVisit && <button className="dream-next" disabled={!pending.optional && (pending.type === "text" ? !text.trim() : selection.length===0)} onClick={submit}>ยืนยัน →</button>}</> : null}
      </>}{!finished && !intro && !reactionState && !showEncounter && !showRelationship && !zoneVisit && pending && lastAnswered && <div className="question-prev-row"><PreviousAnswerButton onClick={editPrevious} /></div>}</section>}</div>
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
