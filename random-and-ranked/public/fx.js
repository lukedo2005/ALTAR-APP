// Sounds (made on the fly, no audio files), buzzes and confetti.

let audio = null;
export let muted = localStorage.getItem('rr-muted') === '1';

export function toggleMute() {
  muted = !muted;
  localStorage.setItem('rr-muted', muted ? '1' : '0');
  return muted;
}

// Browsers only allow sound after a tap.
addEventListener('pointerdown', () => {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
});

function tone(freq, start, length, type = 'triangle', volume = 0.2) {
  if (muted || !audio) return;
  const at = audio.currentTime + start;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length);
}

export const sounds = {
  drumroll(seconds) {
    for (let t = 0; t < seconds; t += 0.06) tone(90 + (t % 0.12) * 200, t, 0.07, 'square', 0.03 + t * 0.05);
  },
  slam: () => tone(110, 0, 0.35, 'sawtooth', 0.25),
  hit: () => [660, 880, 1320].forEach((f, i) => tone(f, i * 0.09, 0.3)),
  miss: () => [220, 165].forEach((f, i) => tone(f, i * 0.18, 0.3, 'sawtooth', 0.12)),
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.4)),
};

export const buzz = (pattern) => navigator.userActivation?.hasBeenActive !== false && navigator.vibrate?.(pattern);

export function confetti(count = 60) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.getElementById('fx');
  const colors = ['#ffd23f', '#ff4d8d', '#3ddc97', '#43b0ff', '#c77dff', '#ff8a3d'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.style.left = `${Math.random() * 100}%`;
    bit.style.background = colors[i % colors.length];
    bit.style.animationDelay = `${Math.random() * 0.5}s`;
    bit.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
    bit.style.setProperty('--drift', `${Math.random() * 30 - 15}vw`);
    layer.append(bit);
    setTimeout(() => bit.remove(), 3800);
  }
}
