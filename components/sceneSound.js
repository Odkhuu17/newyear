// All scenes share the context unlocked by the envelope click.
export function sceneSound(audio, master) {
  let stop;
  const noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i=0; i<samples.length; i++) samples[i]=Math.random()*2-1;

  return (room) => {
    stop?.();
    stop = undefined;
    if (room == null) return;
    const bus = audio.createGain();
    bus.gain.value = 0;
    bus.connect(master);
    bus.gain.setTargetAtTime(1, audio.currentTime, .09);
    const sources = new Set();
    function play(source, volume, length, delay=0, input=source) {
      const start = audio.currentTime + delay;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume, start+.012);
      input.connect(gain).connect(bus);
      sources.add(source);
      source.onended = () => sources.delete(source);
      source.start(start);
      if (length) {
        gain.gain.exponentialRampToValueAtTime(.0001, start+length);
        source.stop(start+length);
      }
    }
    function note(hz, volume, length, delay) {
      const tone = audio.createOscillator();
      tone.frequency.value = hz;
      play(tone, volume, length, delay);
      return tone;
    }
    function hiss(hz, volume, length, delay=0) {
      const source = audio.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = hz;
      source.connect(filter);
      play(source, volume, length, delay, filter);
    }
    let timer, sceneTimeout;
    if (room === 0) {
      const melody = [76,79,83,86,84,83,79,null,74,78,81,83,79,76,74,null];
      let beat = 0;
      function chime() {
        const pitch = melody[beat];
        if (pitch) note(440*2**((pitch-69)/12), .105, 1.6);
        if (beat%4===0) note([196,165,147,196][beat/4], .075, 2.1);
        beat = (beat+1)%melody.length;
      }
      chime();
      timer = setInterval(chime, 490);
    } else if (room === 1) {
      hiss(3600, .055, 11);
      timer = setInterval(() => hiss(1800+Math.random()*3800,.085,.08), 195);
      sceneTimeout = setTimeout(() => clearInterval(timer), 7600);
    } else if (room === 2) {
      // Soft low booms and a short crackle follow the midnight bursts.
      for (const offset of [0, .14, .64, .92, 1.2, 1.72, 1.92, 2.16]) {
        const at = 6 + offset;
        hiss(145, .32, .65, at);
        hiss(2400, .045, .32, at + .04);
      }
      function clink() {
        note(1510,.105,.75,.94);
        note(2040,.065,.65,1.03);
      }
      // Match the rising ribbons and the final starburst at the shoulders.
      [659,784,988,1175,1319,1568,1976].forEach((hz,i) => {
        note(hz,.065,.6,2+i*.21);
      });
      for (const hz of [784,988,1175,1568]) note(hz,.048,.45,3.55);
      sceneTimeout = setTimeout(() => {
        clink();
        timer = setInterval(clink, 800*Math.PI);
      }, 4000);
    } else if (room === "shutter") {
      // Two short mechanical clicks with a softer whir between them.
      hiss(3200, .65, .065);
      hiss(850, .48, .11, .008);
      hiss(5600, .13, .18, .035);
      hiss(2100, .72, .085, .115);
      hiss(570, .42, .12, .122);
      note(265, .13, .08, .12).type = "triangle";
    } else {
      hiss(260,.16,3.2);
      const engine = note(66,.18,3.4);
      engine.type = "triangle";
      engine.frequency.linearRampToValueAtTime(115,audio.currentTime+2.8);
    }
    stop = () => {
      clearInterval(timer);
      clearTimeout(sceneTimeout);
      bus.gain.setTargetAtTime(0,audio.currentTime,.025);
      for (const source of sources) source.stop(audio.currentTime+.12);
      setTimeout(() => bus.disconnect(), 160);
    };
  };
}
