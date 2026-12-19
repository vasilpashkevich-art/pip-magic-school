/* Small procedural effects for Pip's four chapters. */
(() => {
  const key = 'pip-sound-enabled';
  let enabled = false, context, rhythm;
  try { enabled = localStorage.getItem(key) === 'yes'; } catch {}
  const label = () => enabled ? 'Звук включён' : 'Включить звук';
  // Each stroke combines air displacement with a softer feather return.
  let air;
  function prepareAir() {
    if (!air || air.sampleRate !== context.sampleRate) {
      air = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const data = air.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
  }
  function burst(delay, duration, from, to, amplitude, attack, q = .8) {
    prepareAir();
    const t = context.currentTime + delay;
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = air;
    filter.type = 'bandpass'; filter.Q.value = q;
    filter.frequency.setValueAtTime(from,t);
    filter.frequency.exponentialRampToValueAtTime(to,t+duration);
    gain.gain.setValueAtTime(.00001,t);
    gain.gain.linearRampToValueAtTime(amplitude,t+attack);
    gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
    source.connect(filter); filter.connect(gain); gain.connect(context.destination);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    source.start(t, Math.random() * .8, duration);
  }
  function latch(t = 0, level = 1) {
    burst(t,.10,1600,730,.23*level,.004);
    burst(t+.035,.18,510,190,.48*level,.006);
    burst(t+.095,.12,1300,520,.10*level,.005);
  }
  // A hard contact excites several metallic modes with different decay times.
  function strikeCoin(delay, pitch, strength) {
    const start = context.currentTime + delay;
    burst(delay,.042,3600,900,.20*strength,.002);
    [[1,.074,.42],[1.54,.050,.31],[2.37,.029,.21],[3.16,.018,.13]].forEach(([ratio,level,decay])=>{
      const tone=context.createOscillator(), envelope=context.createGain();
      tone.frequency.value=pitch*ratio;
      envelope.gain.setValueAtTime(.0001,start);
      envelope.gain.exponentialRampToValueAtTime(level*strength,start+.003);
      envelope.gain.exponentialRampToValueAtTime(.0001,start+decay);
      tone.connect(envelope); envelope.connect(context.destination);
      tone.onended=()=>{tone.disconnect();envelope.disconnect();};
      tone.start(start); tone.stop(start+decay);
    });
  }
  let effectNumber=0;
  function play(effect) {
    effectNumber++;
    if (!enabled || document.hidden || context?.state !== 'running') return;
    switch(effect) {
      case 'impact':
        burst(0,.15,470,100,.88,.002);
        burst(0,.19,1900,1150,.31,.002,5);
        burst(.026,.18,690,290,.24,.003);
        break;
      case 'wing':
        [0,.32,.69,1.10,1.56,2.05].forEach((t,i) => {
          const force = [ .64,.9,1,.93,.74,.50 ][i];
          burst(t,.35,950,170,.83*force,.085);
          burst(t+.12,.27,1650,640,.22*force,.075);
          burst(t+.23,.15,470,1050,.17*force,.045);
        }); break;
      case 'hinge': burst(0,.52,680,320,.24,.14,3); latch(.37); break;
      case 'board': [0,.11,.25].forEach(t => latch(t,.58)); break;
      case 'stamp': burst(0,.22,350,95,.9,.008); burst(.02,.13,880,360,.22,.006); break;
      case 'paper': [0,.10,.26].forEach(t=>burst(t,.22,3200,1300,.24,.045)); break;
      case 'hearth': [0,.16,.29,.54].forEach(t=>burst(t,.11,1600,380,.24,.003));break;
      case 'tower': burst(0,1.0,720,510,.16,.22,4);break;
      case 'tea': [0,.12,.24,.36,.48].forEach(t=>burst(t,.20,2250,780,.14,.025));break;
      case 'underwater': burst(0,.85,380,100,.42,.18);break;
      case 'water': [0,.38,.84].forEach(t=>burst(t,.60,1100,270,.13,.14)); break;
      case 'oar': burst(0,.35,1550,380,.24,.055);burst(.17,.37,590,160,.17,.10);break;
      case 'gate': latch();burst(.11,1.10,380,100,.42,.12,3);burst(.24,.86,760,310,.18,.13,4);break;
      case 'distantBell': [540,1090,1625].forEach((f,i)=>burst(0,.95,f,f*.996,.19/(i+1),.012,26));break;
      case 'rail':
        burst(0,.28,850,230,.16,.025); burst(.18,.22,720,190,.12,.025);
        burst(.37,.14,390,125,.22,.006); burst(.49,.12,320,140,.17,.006); break;
      case 'platform':
        burst(0,1.15,2900,650,.22,.11);
        burst(.10,.82,845,830,.30,.13,32); burst(.11,.76,1250,1230,.17,.12,28); break;
      case 'hop':
        burst(0,.12,1200,650,.20,.012); burst(.22,.15,470,180,.46,.006);
        burst(.245,.085,1800,780,.14,.003); break;
      case 'frog': burst(0,.14,520,180,.42,.02); break;
      case 'coin': strikeCoin(0,1570+Math.random()*180,.85); break;
      case 'purchase': strikeCoin(0,1420,.9); strikeCoin(.082,1840,.74); strikeCoin(.16,1570,.52); break;
      case 'deposit': strikeCoin(0,1330,.76); strikeCoin(.13,1670,.84); strikeCoin(.27,2040,.76); break;
      case 'bell':
        [1800,2750,4010].forEach((f,i)=>burst(i*.013,.48-i*.08,f,f*.996,.35/(i+1),.005,22)); break;
      case 'click': latch(); break;
    }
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
      context ||= new Audio({latencyHint:'interactive'});
      prepareAir();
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
  const menu = document.createElement('dialog');
  menu.id = 'pipSettings';
  menu.setAttribute('aria-labelledby','pipSettingsTitle');
  menu.innerHTML = '<h2 id="pipSettingsTitle">Меню</h2><div id="pipMain"><button type="button" id="pipToggle"></button><button type="button" id="pipTests">Тесты глав</button><button type="button" id="pipBack">Вернуться в игру</button></div><div id="pipChapters" hidden></div>';
  document.body.append(menu);
  if (window.GameRules?.version) {
    const version = document.createElement('small');
    version.textContent = 'Версия игры ' + GameRules.version;
    menu.querySelector('#pipMain').append(version);
  }
  const chapters=menu.querySelector('#pipChapters'),main=menu.querySelector('#pipMain'),heading=menu.querySelector('h2');
  function selectView(testing){
    chapters.hidden=!testing;main.hidden=testing;heading.textContent=testing?'Тесты глав':'Меню';
  }
  function entry(parent,label,action){
    const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=action;parent.append(button);
  }
  Chapters.list.forEach(({day,title:name})=>{
    entry(chapters,'День '+day+' · '+name,()=>{location.href=new URL('index.html?test='+day,location.href).href;});
  });
  const roomButton=document.createElement('button');
  roomButton.textContent='Моя гостиная';
  roomButton.onclick=()=>{menu.close();openGardenRoom()};
  main.append(roomButton);
  entry(chapters,'Назад',()=>{selectView(false);menu.querySelector('#pipTests').focus()});
  if(Number.isInteger(window.testHouse)){
    entry(main,'Сменить факультет',()=>{location.href=new URL('day-seven-test.html?day='+window.testChapter,location.href).href});
  }
  if(window.testChapter){
    entry(main,'Начать тест заново',()=>{
      for(const suffix of ['map-v1','game-v1','pip-position'])localStorage.removeItem(window.testPrefix+suffix);
      location.reload();
    });
    entry(main,'В основную игру',()=>{location.href=new URL('index.html',location.href).href});
  }
  menu.querySelector('#pipTests').onclick=()=>{selectView(true);chapters.firstElementChild.focus()};
  const trigger = document.createElement('button');
  trigger.type = 'button'; trigger.id = 'pipMenuOpen'; trigger.textContent = '☰ Меню';
  trigger.setAttribute('aria-haspopup','dialog');
  const css = document.createElement('style');
  css.textContent = `[data-pip-sound]{display:none!important}#pipMenuOpen,#pipSettings button{width:auto;min-height:44px;background:#17283a;color:#ffedc5;border:1px solid #c99a51;border-radius:14px;padding:8px 14px;font:600 16px system-ui}#pipMenuOpen{position:fixed;z-index:2147483645;right:max(8px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top))}#pipSettings{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(88vw,340px);height:fit-content;padding:22px;border:1px solid #c99a51;border-radius:20px;background:#102031;color:#ffedc5}#pipSettings::backdrop{background:#071019bd}#pipSettings h2{margin:0 0 16px}#pipSettings button[hidden]{display:none}#pipSettings button{display:block;width:100%;margin-top:10px}`;
  document.head.append(css);
  const sound = menu.querySelector('#pipToggle');
  function menuLabel() {
    sound.textContent = enabled ? 'Звук включён' : 'Звук выключен';
    sound.setAttribute('aria-pressed',String(enabled));
  }
  function place() {
    if(menu.open) return;
    const dialogs = Array.from(document.querySelectorAll('dialog[open]'));
    const host = dialogs.pop() || document.body;
    if(trigger.parentNode !== host) host.append(trigger);
  }
  place();
  new MutationObserver(place).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  trigger.onclick = () => { roomButton.hidden=!['placed','lit'].includes(state.herbology?.room);selectView(false); menuLabel(); menu.showModal(); sync(); };
  sound.onclick = () => { toggle(); menuLabel(); };
  menu.querySelector('#pipBack').onclick = () => menu.close();
  menu.addEventListener('close',()=>{place();trigger.focus();sync();});
  document.addEventListener('click',e=>{
    if(!e.target.closest?.('button') || menu.contains(e.target)) return;
    const before=effectNumber;
    setTimeout(()=>{if(before===effectNumber) play('click');},0);
  },true);
  document.addEventListener('animationstart',e=>{if(e.animationName==='frogLeap' && e.target.matches('.reward-frog')) play('hop');});
  refresh();
})();