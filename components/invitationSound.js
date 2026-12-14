import { sceneSound } from "./sceneSound";

// A short music-box phrase and two filtered paper rustles, generated locally.
export function invitationSound() {
  if (!window.AudioContext) return null;
  const audio = new AudioContext();
  const master = audio.createGain();
  master.gain.value = .32;
  master.connect(audio.destination);
  audio.resume().catch(() => {});
  const scene = sceneSound(audio, master);
  return {
    scene,
    mute(value) {
      master.gain.setTargetAtTime(value ? 0 : .32, audio.currentTime, .015);
    },
    play() {
      const start = audio.currentTime;
      function voice(source, at, volume, length) {
        const envelope = audio.createGain();
        const t = start + at;
        envelope.gain.setValueAtTime(0, t);
        envelope.gain.linearRampToValueAtTime(volume, t + .015);
        envelope.gain.exponentialRampToValueAtTime(.0001, t + length);
        source.connect(envelope).connect(master);
        source.start(t);
        source.stop(t + length);
      }
      function bell(note, at, volume) {
        const tone = audio.createOscillator();
        tone.frequency.value = 440 * 2 ** ((note - 69) / 12);
        voice(tone, at, volume, 1.25);
      }
      [88, 92, 95, 100].forEach((note, i) => bell(note, .14 + i * .064, .12));
      [64, 71, 76, 79, 83, 79, 86].forEach((note, i) => {
        bell(note, .42 + i * .215, .19);
        if (i % 4 === 0) bell([52, 55, 48, 55][i / 4], .42 + i * .215, .13);
      });
      const buffer = audio.createBuffer(1, audio.sampleRate * .5, audio.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 1; i < samples.length; i++) {
        samples[i] = .8 * samples[i - 1] + .2 * (Math.random() * 2 - 1);
      }
      for (const at of [.23, .34, .58, .72, .84]) {
        const noise = audio.createBufferSource();
        noise.buffer = buffer;
        voice(noise, at, .23, .33);
      }
    },
    close() { scene(null); audio.close().catch(() => {}); },
  };
}
