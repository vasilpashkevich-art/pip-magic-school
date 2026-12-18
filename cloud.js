/* Telegram owns the per-bot, per-user storage. The public web build keeps its local save. */
(() => {
  const keys = ['winter-school-savings-v2', 'savings-map-v1', 'pip-position'];
  const head = 'pip_save_v1';
  const page = document.getElementById('cloudGate');
  const notice = document.getElementById('saveStatus');
  let cloud, prefix, base, dirty, timer, active, stopped = false;
  let local, noticeTimer;
  const menu = document.getElementById('gameMenu');
  function placeNotice() {
    const bounds = menu.getBoundingClientRect();
    const clearance = bounds.height ? Math.max(0, window.innerHeight - bounds.top) : 0;
    notice.style.setProperty('--menu-clearance', clearance + 'px');
  }
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(placeNotice).observe(menu);
    window.addEventListener('resize',placeNotice);
    placeNotice();
  }
  function message(text) {
    notice.textContent = text;
    notice.classList.add('show');
    clearTimeout(noticeTimer);
    if (text === 'Сохранено в Telegram') noticeTimer = setTimeout(()=>notice.classList.remove('show'),2500);
  }
  function choose(text, choices) {
    page.querySelector('p').textContent = text;
    const actions = page.querySelector('section');
    actions.replaceChildren();
    if (!page.open) page.showModal();
    return new Promise(resolve => choices.forEach(([label,value]) => {
      const button = document.createElement('button');
      button.className = 'primary';
      button.textContent = label;
      button.onclick = () => { page.close(); resolve(value); };
      actions.append(button);
    }));
  }
  function call(method,...args) {
    return new Promise((resolve,reject) => {
      const timeout = setTimeout(()=>reject(Error('timeout')),10000);
      cloud[method](...args,(err,data)=>{
        clearTimeout(timeout);
        if(err) reject(Error(String(err))); else resolve(data);
      });
    });
  }
  const snapshot = (p) => keys.map(k=>local.getItem(p+k));
  function apply(values) {
    if (!Array.isArray(values) || values.length !== keys.length ||
        values.some(v=>v!==null && typeof v!=='string')) throw Error('invalid snapshot');
    values.forEach((v,i)=>v===null?local.removeItem(prefix+keys[i]):local.setItem(prefix+keys[i],v));
  }
  const parts = meta => Array.from({length:meta.count},(_,i)=>'pip_'+meta.id+'_'+i);
  async function restore(raw) {
    if (!raw) return apply(keys.map(()=>null));
    const meta=JSON.parse(raw);
    if (!Number.isInteger(meta.count)||meta.count<1||meta.count>96) throw Error('invalid manifest');
    const names=parts(meta), data=await call('getItems',names);
    apply(JSON.parse(names.map(k=>data[k]).join('')));
  }
  function mark() {
    dirty=true; local.setItem(prefix+'dirty','1');
    clearTimeout(timer); timer=setTimeout(flush,150);
  }
  async function flush() {
    if (active) return active;
    if (!dirty || stopped) return;
    active=(async()=>{
      while(dirty && !stopped) {
        const previous=await call('getItem',head)||'';
        if(previous!==base) {
          stopped=true;
          await choose('На другом устройстве появился новый прогресс. Загрузить его, чтобы продолжить?', [['Загрузить сохранение',true]]);
          local.removeItem(prefix+'dirty');location.reload();return;
        }
        const body=JSON.stringify(snapshot(prefix));
        const chunks=body.match(/[\s\S]{1,1900}/gu);
        const meta={id:crypto.randomUUID().replaceAll('-',''),count:chunks.length};
        const names=parts(meta);
        for(let i=0;i<names.length;i++) await call('setItem',names[i],chunks[i]);
        if ((await call('getItem',head)||'')!==previous) {
          await call('removeItems',names);continue;
        }
        const raw=JSON.stringify(meta);
        await call('setItem',head,raw);
        base=raw;local.setItem(prefix+'base',base);
        dirty=body!==JSON.stringify(snapshot(prefix));
        if(!dirty) local.removeItem(prefix+'dirty');
        if(previous) try{await call('removeItems',parts(JSON.parse(previous)))}catch{}
      }
      message('Сохранено в Telegram');
    })().catch(()=>{
      message('Прогресс на устройстве. Повторяем синхронизацию…');
      clearTimeout(timer);timer=setTimeout(flush,5000);
    }).finally(()=>{active=null});
    return active;
  }
  function play() {
    contributionStore.recover();
    page.close();
    const script=document.createElement('script');
    script.textContent=document.getElementById('gameSource').textContent;
    document.body.append(script);
  }
  async function start() {
    if (window.testChapter) { play(); return; }
    // The SDK restores launch data from session storage on an in-app reload.
    let cachedLaunch=false;
    try { cachedLaunch=!!JSON.parse(sessionStorage.getItem('__telegram__initParams')||'{}').tgWebAppData } catch {}
    const inTelegram=cachedLaunch || /(?:^|[#?&])tgWebApp(?:Data|Platform|Version)=/.test(location.hash)
      || !!window.TelegramWebviewProxy || !!window.external?.notify || window.parent!==window;
    if(inTelegram && !window.Telegram?.WebApp){
      await new Promise((resolve,reject)=>{
        const sdk=document.createElement('script');
        sdk.src='https://telegram.org/js/telegram-web-app.js?65';
        sdk.onload=resolve;sdk.onerror=()=>reject(Error('SDK unavailable'));
        document.head.append(sdk);
      });
    }
    const tg=window.Telegram?.WebApp;
    if (!tg?.initDataUnsafe?.user?.id) {
      if (/tgWebAppData=/.test(location.hash) || (tg?.initData && tg.platform!=='unknown')) throw Error('SDK unavailable');
      play();return;
    }
    tg.ready();
    if (!tg.isVersionAtLeast('6.9')) {
      await choose('Для синхронизации прогресса обнови Telegram и открой игру снова.',[['Повторить',true]]);
      location.reload();return;
    }
    local=window.localStorage;
    if(!page.open) page.showModal();
    cloud=tg.CloudStorage;prefix='pip-tg-'+tg.initDataUnsafe.user.id+'-';
    contributionStore.setCloudProfile(prefix);
    const raw=await call('getItem',head)||'';
    const cached=local.getItem(prefix+'base')||'';
    dirty=local.getItem(prefix+'dirty')==='1';
    if (!dirty || raw!==cached) {
      if(dirty && raw!==cached) await choose('За время без связи игра была сохранена на другом устройстве. Продолжим с этой версии.',[['Продолжить',true]]);
      await restore(raw);dirty=false;local.removeItem(prefix+'dirty');
    }
    base=raw;local.setItem(prefix+'base',base);
    if(!raw&&!dirty&&!local.getItem(prefix+'migrated')){
      const legacy=snapshot('');
      if(legacy[0]||legacy[1]) {
        const transfer=await choose('На этом устройстве есть прежняя игра. Перенести её в твой Telegram?', [['Перенести мою игру',true],['Начать сначала',false]]);
        if(transfer){apply(legacy);mark()}
      }
      local.setItem(prefix+'migrated','1');
    }
    window.pipStore={
      getItem:k=>local.getItem(prefix+k),
      setItem(k,v){if(local.getItem(prefix+k)!==String(v)){local.setItem(prefix+k,v);mark()}},
      removeItem(k){if(local.getItem(prefix+k)!==null){local.removeItem(prefix+k);mark()}}
    };
    window.pipCloud={flush,markContribution:mark,async reset(){
      keys.forEach(k=>window.pipStore.removeItem(k));mark();await flush();
      if(!dirty&&!stopped)location.reload();
      else document.getElementById('resetError').textContent='Проверяем связь с Telegram. Повтори сброс после синхронизации.';
    }};
    window.addEventListener('online',flush);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
    play();if(dirty)flush();
  }
  page.addEventListener('cancel',e=>e.preventDefault());
  start().catch(async()=>{
    await choose('Не удалось загрузить сохранение. Проверь интернет и попробуй снова.',[['Попробовать снова',true]]);
    location.reload();
  });
})();
