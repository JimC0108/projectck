const SETTINGS_KEY = "cmq-settings-v1";

function loadMuted() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}").muted === true;
  } catch {
    return false;
  }
}

function prefersReducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function createAudio() {
  let ctx = null;
  let muted = loadMuted();
  let musicTimer = null;
  let musicId = 0;
  let scene = "";
  let unlocked = false;

  function AudioCtx() {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    return Ctor ? new Ctor() : null;
  }

  function unlock() {
    if (!ctx) ctx = AudioCtx();
    if (ctx && ctx.state === "suspended") ctx.resume();
    unlocked = true;
    if (scene) setScene(scene, true);
  }

  function tone(freq, dur, type = "sine", gain = 0.04, delay = 0, slide) {
    if (muted || !ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playNotes(notes) {
    if (muted || !ctx) return 0;
    let delay = 0;
    for (const note of notes) {
      tone(note.f, note.dur || 0.2, note.type || "sine", note.gain ?? 0.03, delay);
      delay += (note.dur || 0.2) + (note.gap || 0);
    }
    return delay;
  }

  function stopMusic() {
    musicId += 1;
    if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
  }

  function loopTune(notes, periodMs) {
    stopMusic();
    if (muted || !unlocked || prefersReducedMotion()) return;
    const id = musicId;
    const tick = () => {
      if (id !== musicId || muted) return;
      playNotes(notes);
      musicTimer = setTimeout(tick, periodMs);
    };
    tick();
  }

  function setScene(name, force = false) {
    if (!force && scene === name) return;
    scene = name;
    if (!unlocked || muted) {
      stopMusic();
      return;
    }
    if (name === "greet" || name === "login" || name === "story" || name === "tale") {
      loopTune([
        { f: 523.25, dur: 0.28, gap: 0.12, type: "sine", gain: 0.025 },
        { f: 659.25, dur: 0.28, gap: 0.12, type: "sine", gain: 0.025 },
        { f: 783.99, dur: 0.28, gap: 0.12, type: "sine", gain: 0.025 },
        { f: 880, dur: 0.32, gap: 0.16, type: "triangle", gain: 0.022 },
        { f: 783.99, dur: 0.4, gap: 0.2, type: "sine", gain: 0.02 },
      ], 8000);
    } else if (name === "sugarnova") {
      loopTune([
        { f: 523.25, dur: 0.16, gap: 0.08, type: "triangle", gain: 0.024 },
        { f: 783.99, dur: 0.16, gap: 0.08, type: "triangle", gain: 0.024 },
        { f: 880, dur: 0.16, gap: 0.08, type: "triangle", gain: 0.024 },
        { f: 783.99, dur: 0.22, gap: 0.12, type: "triangle", gain: 0.022 },
      ], 3200);
    } else if (name === "fructara") {
      loopTune([
        { f: 587.33, dur: 0.18, gap: 0.1, type: "sine", gain: 0.022 },
        { f: 659.25, dur: 0.18, gap: 0.1, type: "sine", gain: 0.022 },
        { f: 783.99, dur: 0.18, gap: 0.1, type: "sine", gain: 0.022 },
        { f: 880, dur: 0.26, gap: 0.14, type: "triangle", gain: 0.02 },
      ], 3600);
    } else {
      stopMusic();
    }
  }

  return {
    get muted() {
      return muted;
    },
    get unlocked() {
      return unlocked;
    },
    toggle() {
      muted = !muted;
      if (muted) stopMusic();
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({ muted }));
      } catch {
        /* Private mode can reject storage. Mute still applies for this visit. */
      }
      if (!muted && unlocked) setScene(scene, true);
      return muted;
    },
    unlock,
    setScene,
    playNotes,
    stopMusic,
    tap() {
      tone(720, 0.05, "triangle", 0.03);
    },
    swap() {
      tone(480, 0.07, "sine", 0.028, 0, 620);
      tone(640, 0.08, "sine", 0.028, 0.05, 820);
    },
    match(size = 3, combo = 1) {
      const step = Math.min(5, Math.max(1, combo)) - 1;
      const start = 523 * (2 ** (step / 12));
      const notes = [start, start * (5 / 4), start * 1.5];
      if (size > 3) notes.push(start * 2);
      notes.forEach((f, i) => tone(f, 0.1 + i * 0.02, "triangle", 0.04, i * 0.055));
    },
    good() {
      tone(784, 0.11, "triangle", 0.045);
      tone(1046, 0.16, "sine", 0.04, 0.1);
      tone(1175, 0.1, "triangle", 0.03, 0.22);
      tone(1568, 0.12, "sine", 0.028, 0.3);
    },
    bad() {
      tone(280, 0.16, "sine", 0.03, 0, 200);
    },
    harp() {
      [659.25, 783.99, 987.77, 1318.51].forEach((f, i) => tone(f, 0.08, "triangle", 0.028, i * 0.04));
    },
    cheer() {
      tone(1046, 0.1, "triangle", 0.035);
      tone(1319, 0.14, "sine", 0.03, 0.1);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, "triangle", 0.04, i * 0.1));
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.18, "sine", 0.032, 0.45 + i * 0.12));
    },
    lose() {
      [392, 330, 262].forEach((f, i) => tone(f, 0.14, "sine", 0.03, i * 0.1));
    },
    star(count = 1) {
      const n = Math.max(1, Math.min(3, count));
      for (let i = 0; i < n; i++) {
        const t = 0.08 + i * 0.12;
        tone(1319, 0.08, "sine", 0.03, t);
        tone(1760, 0.1, "triangle", 0.025, t + 0.04);
      }
    },
    bell() {
      [1319, 1760, 2093].forEach((f, i) => tone(f, 0.14, "sine", 0.035, i * 0.08));
    },
    chime() {
      [784, 988, 1318, 1568].forEach((f, i) => tone(f, 0.16, "sine", 0.04, i * 0.07));
      tone(2093, 0.22, "triangle", 0.028, 0.32);
    },
    zoom() {
      tone(520, 0.28, "sine", 0.025, 0, 180);
      tone(1175, 0.1, "triangle", 0.03, 0.16);
      tone(1568, 0.12, "sine", 0.024, 0.24);
    },
  };
}
