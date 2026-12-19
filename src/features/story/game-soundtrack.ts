type Track = "ambient" | "pop" | "rock" | "indie" | "hip-hop" | "luk-thung" | "electronic";

const genreTracks = new Map<string, Track>([
  ["ป๊อป", "pop"],
  ["ร็อก", "rock"],
  ["อินดี้", "indie"],
  ["ฮิปฮอป", "hip-hop"],
  ["ลูกทุ่ง", "luk-thung"],
  ["อิเล็กทรอนิกส์", "electronic"],
]);

export function genrePreviewTrack(genres: readonly string[] = []): Track {
  return genreTracks.get(genres.at(-1) ?? "") ?? "ambient";
}

type Voice = "keys" | "pluck" | "flute" | "synth" | "bass" | "kick";

type Arrangement = {
  bpm: number;
  voice: Voice;
  lead: readonly (number | null)[];
  chords: readonly (readonly number[])[];
  bassBeats: readonly number[];
  pulseBeats: readonly number[];
};

const softChords = [[48, 55, 59, 64], [45, 55, 60, 64], [41, 53, 57, 64], [43, 55, 57, 62]];
const arrangements: Record<Track, Arrangement> = {
  ambient: {
    bpm: 72, voice: "keys", chords: softChords,
    lead: [null, 67, 71, 72, null, 69, 67, null, 64, null, 69, 67, 62, null, 67, null],
    bassBeats: [], pulseBeats: [],
  },
  pop: {
    bpm: 104, voice: "keys", chords: softChords,
    lead: [72, 76, 79, 76, 72, 69, 76, null, 77, 76, 72, 69, 71, 74, 76, null],
    bassBeats: [0, 2], pulseBeats: [0, 2],
  },
  rock: {
    bpm: 108, voice: "pluck", chords: [[45, 52, 57, 60], [48, 55, 60, 64], [43, 50, 55, 59], [41, 48, 53, 57]],
    lead: [69, 72, 74, null, 76, 74, 72, 67, 67, 71, 74, 71, 69, 65, 64, null],
    bassBeats: [0, 1, 2, 3], pulseBeats: [0, 2],
  },
  indie: {
    bpm: 87, voice: "pluck", chords: [[48, 55, 59, 62], [47, 55, 59, 64], [45, 52, 55, 60], [41, 53, 57, 60]],
    lead: [76, null, 79, 74, 76, 71, null, 74, 72, null, 76, 79, 77, 72, 69, null],
    bassBeats: [0], pulseBeats: [],
  },
  "hip-hop": {
    bpm: 82, voice: "keys", chords: [[45, 52, 55, 60], [41, 48, 52, 57], [50, 57, 60, 65], [40, 55, 59, 62]],
    lead: [null, 72, 67, null, null, 69, 64, null, 65, null, 72, null, 71, null, 67, null],
    bassBeats: [0, 3], pulseBeats: [0, 3],
  },
  "luk-thung": {
    bpm: 94, voice: "flute", chords: [[50, 57, 60, 65], [48, 55, 60, 64], [46, 53, 57, 62], [45, 52, 57, 60]],
    lead: [74, 77, 79, 81, 79, 77, 76, 72, 74, 77, 81, 86, 84, 81, 77, 74],
    bassBeats: [0, 2], pulseBeats: [0],
  },
  electronic: {
    bpm: 114, voice: "synth", chords: [[45, 52, 60, 64], [41, 48, 57, 60], [48, 55, 64, 67], [43, 50, 59, 62]],
    lead: [69, 76, 81, 76, 65, 72, 77, 72, 67, 76, 79, 76, 67, 74, 79, 74],
    bassBeats: [0, 2], pulseBeats: [0, 1, 2, 3],
  },
};

const fadeTime = 0.18;

function scheduleNote(context: AudioContext, output: GainNode, voice: Voice, note: number, start: number, duration: number, strength: number) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const pitch = 440 * 2 ** ((note - 69) / 12);
  oscillator.type = voice === "pluck" || voice === "synth" ? "triangle" : "sine";
  oscillator.frequency.setValueAtTime(pitch, start);
  if (voice === "kick") oscillator.frequency.exponentialRampToValueAtTime(38, start + duration);
  const attack = voice === "flute" ? 0.04 : 0.009;
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.linearRampToValueAtTime(strength, start + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope).connect(output);
  oscillator.start(start);
  oscillator.stop(start + duration);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
}

export function createGameSoundtrack() {
  let context: AudioContext | undefined;
  let active: { track: Track; output: GainNode; timer: ReturnType<typeof setInterval> } | undefined;

  function stop() {
    if (!active || !context) return;
    const { timer, output } = active;
    const now = context.currentTime;
    clearInterval(timer);
    output.gain.cancelScheduledValues(now);
    output.gain.setTargetAtTime(0, now, fadeTime / 4);
    setTimeout(() => output.disconnect(), fadeTime * 1000 + 40);
    active = undefined;
  }

  return {
    async unlock() {
      context ??= new AudioContext();
      if (context.state !== "running") await context.resume();
    },
    play(track: Track) {
      if (!context || active?.track === track) return;
      stop();
      const audio = context;
      const { bpm, voice, lead, chords, bassBeats, pulseBeats } = arrangements[track];
      const secondsPerBeat = 60 / bpm;
      const output = audio.createGain();
      output.connect(audio.destination);
      output.gain.setValueAtTime(0, audio.currentTime);
      output.gain.linearRampToValueAtTime(1, audio.currentTime + fadeTime);
      let beatIndex = 0;
      let nextBeat = audio.currentTime + 0.035;

      function schedule() {
        // Realign after a backgrounded tab so missed beats never play in a burst.
        if (nextBeat < audio.currentTime) nextBeat = audio.currentTime + 0.035;
        while (nextBeat < audio.currentTime + 0.25) {
          const beat = beatIndex % 4;
          const chord = chords[Math.floor(beatIndex / 4)];
          if (beat === 0) {
            chord.forEach((pitch, index) =>
              scheduleNote(audio, output, "keys", pitch, nextBeat + index * 0.045, secondsPerBeat * 3.65, 0.024),
            );
          }
          if (bassBeats.includes(beat)) scheduleNote(audio, output, "bass", chord[0] - 12, nextBeat, secondsPerBeat * 0.85, 0.044);
          if (pulseBeats.includes(beat)) scheduleNote(audio, output, "kick", 41, nextBeat, 0.18, 0.05);
          const melody = lead[beatIndex];
          if (melody !== null) {
            const offset = voice === "keys" && beat % 2 ? secondsPerBeat * 0.16 : 0;
            scheduleNote(audio, output, voice, melody, nextBeat + offset, secondsPerBeat * 1.05, 0.065);
          }
          beatIndex = (beatIndex + 1) % lead.length;
          nextBeat += secondsPerBeat;
        }
      }

      schedule();
      active = { track, output, timer: setInterval(schedule, 120) };
    },
    stop,
    dispose() {
      stop();
      if (context) void context.close().catch(() => {});
      context = undefined;
    },
  };
}
