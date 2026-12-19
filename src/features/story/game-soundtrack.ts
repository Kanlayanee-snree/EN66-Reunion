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

type Voice = "bell" | "keys" | "pluck" | "flute" | "synth" | "bass" | "kick" | "shaker" | "snare";

type Arrangement = {
  bpm: number;
  voice: Voice;
  cutoff: number;
  swing: number;
  lead: readonly (number | null)[];
  sparkle: readonly (number | null)[];
  chords: readonly (readonly number[])[];
  bassBeats: readonly number[];
  pulseBeats: readonly number[];
  snareBeats: readonly number[];
  shakerOffbeat: boolean;
  chingPulse?: boolean;
};

// Uplifting, warm, cozy major-7 / add9 progressions for an inviting reunion vibe.
const warmChords = [
  [53, 57, 60, 64], // Fmaj7
  [55, 59, 62, 64], // G6
  [52, 55, 59, 62], // Em7
  [57, 60, 64, 67], // Am7
];

const brightPopChords = [
  [48, 55, 59, 64], // Cmaj7
  [55, 59, 62, 67], // G
  [57, 60, 64, 67], // Am7
  [53, 57, 60, 64], // Fmaj7
];

const arrangements: Record<Track, Arrangement> = {
  // Happy, cozy, sparkling, upbeat-yet-chill background loop (96 BPM, never sleepy or harsh)
  ambient: {
    bpm: 96,
    voice: "bell",
    cutoff: 2600,
    swing: 0.04,
    chords: warmChords,
    lead: [69, 72, 76, 72, 71, 74, 76, null, 71, 74, 76, 79, 76, 72, 74, null],
    sparkle: [null, null, 81, null, null, null, 79, null, null, null, 83, null, null, null, 81, null],
    bassBeats: [0, 2],
    pulseBeats: [0],
    snareBeats: [],
    shakerOffbeat: true,
  },
  // Cheerful, sunny Thai pop reunion chorus feel
  pop: {
    bpm: 118,
    voice: "keys",
    cutoff: 3200,
    swing: 0.02,
    chords: brightPopChords,
    lead: [72, 76, 79, 81, 79, 76, 74, 71, 72, 76, 79, 76, 77, 76, 74, null],
    sparkle: [84, null, 79, null, 83, null, 79, null, 81, null, 76, null, 81, null, 79, null],
    bassBeats: [0, 2],
    pulseBeats: [0, 2],
    snareBeats: [1, 3],
    shakerOffbeat: true,
  },
  // Energetic, uplifting indie-rock riff (driving yet warm on the ears)
  rock: {
    bpm: 124,
    voice: "pluck",
    cutoff: 3400,
    swing: 0,
    chords: [
      [45, 52, 57, 64], // A5
      [48, 55, 60, 67], // C5
      [43, 50, 55, 62], // G5
      [41, 48, 53, 60], // F5
    ],
    lead: [69, 69, 72, 74, 76, 76, 74, 72, 71, 71, 74, 76, 74, 72, 69, 67],
    sparkle: [null, 81, null, 81, null, 84, null, 84, null, 79, null, 79, null, 81, null, 79],
    bassBeats: [0, 1, 2, 3],
    pulseBeats: [0, 2],
    snareBeats: [1, 3],
    shakerOffbeat: true,
  },
  // Breezy, sunlit dreamy indie arpeggio
  indie: {
    bpm: 100,
    voice: "pluck",
    cutoff: 2500,
    swing: 0.06,
    chords: [
      [48, 55, 59, 62], // Cmaj9
      [47, 55, 59, 64], // Em/B
      [45, 52, 55, 60], // Am7
      [41, 53, 57, 60], // Fmaj7
    ],
    lead: [76, 74, 79, 76, 74, 71, 74, null, 72, 76, 79, 76, 77, 74, 72, null],
    sparkle: [null, null, 83, null, null, null, 83, null, null, null, 81, null, null, null, 79, null],
    bassBeats: [0, 2],
    pulseBeats: [0],
    snareBeats: [2],
    shakerOffbeat: true,
  },
  // Bouncy, chill boom-bap lo-fi hip-hop groove
  "hip-hop": {
    bpm: 90,
    voice: "keys",
    cutoff: 2100,
    swing: 0.14,
    chords: [
      [45, 52, 55, 60], // Am7
      [41, 48, 52, 57], // Fmaj7
      [50, 57, 60, 65], // Dm7
      [43, 53, 59, 62], // G7
    ],
    lead: [null, 72, 74, null, 76, null, 72, null, 69, 72, 74, null, 71, null, 67, null],
    sparkle: [null, null, null, 79, null, null, null, 76, null, null, null, 77, null, null, null, 74],
    bassBeats: [0, 2, 3],
    pulseBeats: [0, 3],
    snareBeats: [1, 3],
    shakerOffbeat: true,
  },
  // Upbeat, unmistakable Thai pentatonic luk-thung groove with ching bell pulse!
  "luk-thung": {
    bpm: 116,
    voice: "flute",
    cutoff: 3200,
    swing: 0.04,
    chords: [
      [50, 57, 60, 65], // Dm7
      [48, 55, 60, 64], // C
      [46, 53, 57, 62], // Bb
      [45, 52, 57, 60], // Am
    ],
    lead: [74, 77, 79, 81, 79, 77, 74, 72, 74, 77, 81, 86, 84, 81, 79, 77],
    sparkle: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    bassBeats: [0, 2],
    pulseBeats: [0, 2],
    snareBeats: [1, 3],
    shakerOffbeat: false,
    chingPulse: true,
  },
  // Sparkling light festival-lite electronic groove
  electronic: {
    bpm: 126,
    voice: "synth",
    cutoff: 3600,
    swing: 0,
    chords: [
      [45, 52, 60, 64], // Am
      [41, 48, 57, 60], // F
      [48, 55, 64, 67], // C
      [43, 50, 59, 62], // G
    ],
    lead: [69, 76, 81, 76, 65, 72, 77, 72, 67, 76, 79, 76, 67, 74, 79, 74],
    sparkle: [81, null, 84, null, 77, null, 81, null, 79, null, 84, null, 79, null, 83, null],
    bassBeats: [0, 2],
    pulseBeats: [0, 1, 2, 3],
    snareBeats: [1, 3],
    shakerOffbeat: true,
  },
};

const fadeTime = 0.16;

function createNoiseBuffer(audio: AudioContext): AudioBuffer {
  const length = Math.floor(audio.sampleRate * 0.12);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function scheduleNoiseHit(
  context: AudioContext,
  output: AudioNode,
  buffer: AudioBuffer,
  start: number,
  duration: number,
  freq: number,
  strength: number
) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(freq, start);
  const env = context.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(strength, start + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(env).connect(output);
  source.start(start);
  source.stop(start + duration + 0.01);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    env.disconnect();
  };
}

function scheduleNote(
  context: AudioContext,
  output: AudioNode,
  voice: Voice,
  note: number,
  start: number,
  duration: number,
  strength: number
) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const pitch = 440 * 2 ** ((note - 69) / 12);

  if (voice === "pluck" || voice === "synth") {
    oscillator.type = "triangle";
  } else if (voice === "flute") {
    oscillator.type = "sine";
  } else if (voice === "bell") {
    oscillator.type = "sine";
  } else {
    oscillator.type = "sine";
  }

  oscillator.frequency.setValueAtTime(pitch, start);
  if (voice === "kick") {
    oscillator.frequency.setValueAtTime(110, start);
    oscillator.frequency.exponentialRampToValueAtTime(42, start + duration * 0.8);
  } else if (voice === "bell") {
    // Subtle overtone shimmer via second harmonic oscillator for cozy Rhodes/marimba sparkle
    const overtone = context.createOscillator();
    const overGain = context.createGain();
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(pitch * 2, start);
    overGain.gain.setValueAtTime(0.0001, start);
    overGain.gain.linearRampToValueAtTime(strength * 0.22, start + 0.006);
    overGain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.48);
    overtone.connect(overGain).connect(output);
    overtone.start(start);
    overtone.stop(start + duration * 0.52);
    overtone.onended = () => {
      overtone.disconnect();
      overGain.disconnect();
    };
  }

  const attack = voice === "flute" ? 0.028 : voice === "bell" ? 0.006 : 0.008;
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.linearRampToValueAtTime(strength, start + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope).connect(output);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.01);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
}

export function createGameSoundtrack() {
  let context: AudioContext | undefined;
  let noiseBuffer: AudioBuffer | undefined;
  let active: { track: Track; output: GainNode; filter: BiquadFilterNode; timer: ReturnType<typeof setInterval> } | undefined;

  function stop() {
    if (!active || !context) return;
    const { timer, output, filter } = active;
    const now = context.currentTime;
    clearInterval(timer);
    output.gain.cancelScheduledValues(now);
    output.gain.setTargetAtTime(0, now, fadeTime / 4);
    setTimeout(() => {
      output.disconnect();
      filter.disconnect();
    }, fadeTime * 1000 + 60);
    active = undefined;
  }

  return {
    async unlock() {
      context ??= new AudioContext();
      noiseBuffer ??= createNoiseBuffer(context);
      if (context.state !== "running") await context.resume();
    },
    play(track: Track | null) {
      if (track === null) {
        stop();
        return;
      }
      if (!context || active?.track === track) return;
      stop();
      const audio = context;
      noiseBuffer ??= createNoiseBuffer(audio);
      const { bpm, voice, cutoff, swing, lead, sparkle, chords, bassBeats, pulseBeats, snareBeats, shakerOffbeat, chingPulse } = arrangements[track];
      const secondsPerBeat = 60 / bpm;

      const filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoff, audio.currentTime);
      filter.Q.setValueAtTime(0.7, audio.currentTime);

      const output = audio.createGain();
      output.connect(filter).connect(audio.destination);
      output.gain.setValueAtTime(0, audio.currentTime);
      output.gain.linearRampToValueAtTime(1, audio.currentTime + fadeTime);

      let beatIndex = 0;
      let nextBeat = audio.currentTime + 0.03;

      function schedule() {
        // Realign after a backgrounded tab so missed beats never burst.
        if (nextBeat < audio.currentTime) nextBeat = audio.currentTime + 0.03;
        while (nextBeat < audio.currentTime + 0.25) {
          const beat = beatIndex % 4;
          const chord = chords[Math.floor(beatIndex / 4)];
          const swingOffset = beat % 2 === 1 ? secondsPerBeat * swing : 0;
          const t = nextBeat + swingOffset;

          // Warm chord pad strumming lightly on beat 0 (and gentle comp on beat 2 for upbeat feel)
          if (beat === 0) {
            chord.forEach((pitch, index) =>
              scheduleNote(audio, output, "keys", pitch, nextBeat + index * 0.032, secondsPerBeat * 3.4, 0.022),
            );
          } else if (beat === 2 && track !== "hip-hop") {
            chord.slice(1).forEach((pitch, index) =>
              scheduleNote(audio, output, "keys", pitch, nextBeat + index * 0.02, secondsPerBeat * 1.4, 0.013),
            );
          }

          if (bassBeats.includes(beat)) {
            scheduleNote(audio, output, "bass", chord[0] - 12, nextBeat, secondsPerBeat * 0.72, 0.048);
          }
          if (pulseBeats.includes(beat)) {
            scheduleNote(audio, output, "kick", 55, nextBeat, 0.14, 0.062);
          }
          if (snareBeats.includes(beat) && noiseBuffer) {
            scheduleNoiseHit(audio, output, noiseBuffer, nextBeat, 0.09, 1800, 0.024);
          }
          if (shakerOffbeat && noiseBuffer) {
            scheduleNoiseHit(audio, output, noiseBuffer, nextBeat + secondsPerBeat * 0.5, 0.045, 5800, 0.011);
          }
          if (chingPulse && (beat === 1 || beat === 3)) {
            // Soft metallic Thai ching accent ("ching" open on 1, "chap" crisp on 3)
            const chingLen = beat === 1 ? 0.24 : 0.06;
            scheduleNote(audio, output, "bell", beat === 1 ? 98 : 95, nextBeat, chingLen, 0.014);
          }

          const melody = lead[beatIndex];
          if (melody !== null) {
            scheduleNote(audio, output, voice, melody, t, secondsPerBeat * 0.88, 0.056);
          }
          const topSparkle = sparkle[beatIndex];
          if (topSparkle !== null) {
            scheduleNote(audio, output, "bell", topSparkle, t + secondsPerBeat * 0.5, secondsPerBeat * 0.7, 0.018);
          }

          beatIndex = (beatIndex + 1) % lead.length;
          nextBeat += secondsPerBeat;
        }
      }

      schedule();
      active = { track, output, filter, timer: setInterval(schedule, 100) };
    },
    stop,
    dispose() {
      stop();
      if (context) void context.close().catch(() => {});
      context = undefined;
      noiseBuffer = undefined;
    },
  };
}
