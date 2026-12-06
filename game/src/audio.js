// Small sounds, synthesized live with WebAudio: no audio files, no network.
// Every cue is a short oscillator phrase; nothing plays until the player
// has clicked once, so browsers never block it.

export function createSfx() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, at, dur, type = 'sine', vol = 0.12) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ac.currentTime + at);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  }

  function play(name) {
    ensure();
    if (!ctx || muted) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    switch (name) {
      case 'blip':
        tone(520, 0, 0.08, 'sine', 0.08);
        break;
      case 'talk':
        tone(392, 0, 0.07, 'triangle', 0.07);
        tone(330, 0.07, 0.07, 'triangle', 0.07);
        break;
      case 'pickup':
        tone(660, 0, 0.1, 'sine', 0.1);
        tone(880, 0.09, 0.14, 'sine', 0.1);
        break;
      case 'locked':
        tone(180, 0, 0.12, 'square', 0.05);
        tone(150, 0.1, 0.14, 'square', 0.05);
        break;
      case 'creak':
        tone(140, 0, 0.3, 'sawtooth', 0.04);
        tone(210, 0.18, 0.3, 'sawtooth', 0.04);
        break;
      case 'pour':
        tone(300, 0, 0.16, 'sine', 0.07);
        tone(260, 0.14, 0.16, 'sine', 0.07);
        tone(220, 0.28, 0.2, 'sine', 0.07);
        break;
      case 'success':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.11));
        break;
      default:
        break;
    }
  }

  return {
    play,
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
