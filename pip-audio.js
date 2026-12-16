/* Small procedural effects for Pip's four chapters. */
(() => {
  const key = 'pip-sound-enabled';
  let enabled = false, context, rhythm;
  try { enabled = localStorage.getItem(key) === 'yes'; } catch {}
  const label = () => enabled ? 'Звук включён' : 'Включить звук';
  function voice(hz, endHz, seconds, volume, delay = 0, wave = 'sine') {
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(hz, start);
    oscillator.frequency.exponentialRampToValueAtTime(endHz, start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain); gain.connect(context.destination);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(start); oscillator.stop(start + seconds);
  }
  function rustle(seconds, frequency, volume, delay = 0) {
    const start = context.currentTime + delay, rate = context.sampleRate;
    const buffer = context.createBuffer(1, Math.ceil(rate * seconds), rate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource(), tone = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = buffer; tone.type = 'bandpass'; tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + seconds * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(tone); tone.connect(gain); gain.connect(context.destination);
    source.onended = () => { source.disconnect(); tone.disconnect(); gain.disconnect(); };
    source.start(start);
  }
  function play(effect) {
    if (!enabled || document.hidden || context?.state !== 'running') return;
    if (effect === 'hinge') voice(230, 120, .33, .035, 0, 'triangle');
    if (effect === 'wing') for (const delay of [0,.16,.32]) rustle(.18, 650, .14, delay);
    if (effect === 'paper') rustle(.24, 2200, .13);
    if (effect === 'stamp') voice(135, 49, .15, .12);
    if (effect === 'coin') { voice(1640, 1550, .22, .044); voice(2210, 2100, .18, .07); }
    if (effect === 'board') for (const delay of [0,.06,.12]) rustle(.06, 1100, .19, delay);
    if (effect === 'frog') voice(290, 760, .14, .055, 0, 'triangle');
    if (effect === 'bell') { voice(800, 790, .44, .06); voice(1580, 1560, .30, .02); }
    if (effect === 'rail') for (const delay of [0,.13]) voice(95, 44, .09, .044, delay);
  }
  function halt() {
    clearInterval(rhythm); rhythm = undefined;
    if (context && context.state !== 'closed') { const old = context; context = undefined; old.close().catch(() => {}); }
  }
  function sync() {
    const train = document.querySelector('[data-pip-train]');
    const rolling = enabled && !document.hidden && context?.state === 'running' &&
      train?.getClientRects().length && !document.querySelector('dialog[open], #menuSheet:not(.hidden)');
    if (rolling && !rhythm) rhythm = setInterval(() => play('rail'), 720);
    if (!rolling && rhythm) { clearInterval(rhythm); rhythm = undefined; }
  }
  function unlock() {
    if (!enabled || document.hidden) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      context ||= new Audio();
      if (context.state !== 'running') context.resume().then(sync).catch(() => {});
      else sync();
    } catch {}
  }
  function refresh() {
    document.querySelectorAll('[data-pip-sound]').forEach(button => {
      button.textContent = label(); button.setAttribute('aria-pressed', String(enabled));
    });
  }
  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem(key, enabled ? 'yes' : 'no'); } catch {}
    if (enabled) { unlock(); if(context) context.resume().then(() => play('bell')).catch(() => {}); }
    else halt();
    refresh();
  }
  window.pipAudio = { play, label, toggle };
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', () => document.hidden ? halt() : unlock());
  window.addEventListener('pagehide', halt);
  new MutationObserver(sync).observe(document.querySelector('#app'), { childList:true, subtree:true, attributes:true, attributeFilter:['class','open'] });
  refresh();
})();