const charmsScenes = {
  door: ['Белое перо','door','Из-за двери слышится: «Каждой паре понадобится одно перо». Пип замирает. «Лея, только честно. У меня на голове сейчас учебное пособие?»','Снять перо с Пипа','desk'],
  desk: ['У окна','class','Лея освобождает место рядом. На парте три латунных кольца и плетёное гнездо. Пип примеряется к гнезду. «Место назначения пока прошу оставить свободным», — раздаётся с кафедры. Пип тихонько перебирается на край парты.','Достать свою палочку','wand'],
  wand: ['Перед уроком','wand','Ты достаёшь палочку, которую выбрал в лавке. Лея прижимает ваше перо тетрадью, чтобы не сдуло. Пока преподаватель обходит класс, Пип замечает в сумке знакомую карту.','Раскрыть карту','first'],
  first: ['Первая отметка','map','У нас есть минутка до практики. Сколько тебе удобно отложить этим утром? Выбери сумму и подтверди её, когда отложишь деньги.'],
  practice: ['Первый взмах','practice','«Вингардиум Левиоса». Проведи палочкой по дуге вверх или нажми «Взмахнуть палочкой».'],
  lift: ['Оно держится!','lift','Лея подставляет ладонь под перо. Между пальцами и белым пушком остаётся просвет. «Смотри, ты сам его поднял!»','Направить к кольцам','draft'],
  draft: ['Откуда дует?','board','Стоит перу приблизиться к решётке, как кончик шарфа Пипа взлетает. У дальней решётки ленточку тянет вниз. Лея успевает поймать перо. «Давай ещё раз. Теперь следи за лентами».','Начать упражнение','rings'],
  rings: ['Перо над партой','rings','Проведи перо через три кольца. Выбери направление взмаха и посмотри, как воздух изменит его путь.'],
  sketch: ['Зарисовка после урока','class','Лея уже взялась за карандаш. «Вот тут твоё перо взлетело. А вот тут я успела срисовать Пипа».','Заглянуть в тетрадь','second'],
  second: ['Две стрелки и одна сова','notes','«Я всего на секунду расправил крылья. Ты и сумку успела нарисовать?» Пока Лея дорисовывает пряжку, можно сделать вторую отметку на карте.'],
  bookmark: ['Перо на память','bookmark','Преподаватель разрешает оставить учебное перо. Лея раскрывает тетрадь на странице с тремя кольцами. «Положишь его сюда? Руками я и сама умею».','Уложить перо между страницами','done'],
  done: ['До следующего урока','notes','Ты провёл перо через три кольца и последним взмахом уложил его в тетрадь. Пип выглядывает из сумки: «А до следующего урока мы пойдём пешком? Пока ты не научился поднимать сов».']
};
function charmsChapter(map){
  const story=Chapters.story(8);
  const gate=GameRules.depositGate(8,story.scene);
  if(gate && (depositCount(map,8)>=gate.required || map.done.every(Boolean))){
    story.scene=gate.next;
    rewardPersist();
  }
  const scene=story.scene;
  const [title,art,line,label,next]=charmsScenes[scene];
  const house=state.sortingStory?.house ?? 0;
  const shell=document.getElementById('journeyShell');
  function advance(to){
    if(Chapters.active().day!==8 || story.scene!==scene)return;
    story.scene=to;
    save();
  }
  const sources={door:'castle/bell'+(Number(house)?'-'+house:'')+'.webp',class:'charms/class-'+house+'.webp',
    map:'castle/savings'+(Number(house)?'-'+house:'')+'.webp',wand:journeyArt['wand'+schoolInventory().wand]||'packed-wand.webp',
    notes:'charms/notes.webp',bookmark:'charms/bookmark.webp'};
  const board=!sources[art];
  const picture=board?'<div class="charms-board"><img class="charms-desk" src="charms/board.webp" alt="На парте три кольца, две решётки с лентами и гнездо"><img class="charms-feather" src="charms/feather.webp" alt="Белое перо"></div>':
    '<img class="charms-art" src="'+sources[art]+'" alt="'+title+'">';
  shell.innerHTML='<section class="journey-paper"><div class="eyebrow">'+chapterProgress(8)+'</div><h2>'+title+'</h2>'+picture+pipLine((scene==='done'?goodbyeSavings(map,8)+' ':'')+line)+'</section><div class="journey-actions charms-actions"></div>';
  const actions=shell.querySelector('.charms-actions');
  function button(text,run){
    const el=document.createElement('button');
    el.className='primary';el.textContent=text;el.onclick=run;actions.append(el);
  }
  if(label)button(label,()=>advance(next));
  if(gate)button(scene==='second'?'Сделать вторую отметку':'Выбрать сумму на карте',()=>{if(chapterAcceptsDeposit(8))step(4)});
  if(art==='practice'){
    const pad=shell.querySelector('.charms-board');
    pad.classList.add('charms-practice');
    let startY;
    pad.onpointerdown=e=>{startY=e.clientY;pad.setPointerCapture(e.pointerId)};
    pad.onpointercancel=()=>{startY=undefined};
    pad.onpointerup=e=>{if(startY-e.clientY>18)advance('lift');startY=undefined};
    button('Взмахнуть палочкой',()=>advance('lift'));
  }
  if(art==='lift')shell.querySelector('.charms-feather').classList.add('charms-rise');
  if(art==='rings')mountCharmsRings(shell,story,button,()=>advance('sketch'));
}
function mountCharmsRings(shell,story,button,finish){
  const feather=shell.querySelector('.charms-feather');
  const board=shell.querySelector('.charms-board');
  for(const name of ['up','down']){
    const air=document.createElement('i');
    air.className='charms-air '+name;
    air.setAttribute('aria-hidden','true');
    board.append(air);
  }
  const status=document.createElement('p');
  status.className='charms-status';status.setAttribute('role','status');board.after(status);
  const centers=[21,48,73], starts=[7,29,55,80], level=43;
  let busy=false;
  function place(x,y){feather.style.left=x+'%';feather.style.top=y+'%'}
  function controls(message){
    const i=story.rings;
    shell.querySelector('.charms-actions').replaceChildren();
    place(starts[i],level);
    status.textContent=message||(i===3?'Все три кольца пройдены.':'Кольцо '+(i+1)+' из 3. Куда направить перо?');
    if(i===3)button('Опустить в гнездо',()=>fly(0,true));
    else ['Чуть выше','Прямо','Чуть ниже'].forEach((label,j)=>button(label,()=>fly(j-1,false)));
  }
  async function fly(direction,landing){
    if(busy)return;
    busy=true;
    const i=story.rings;
    const current=starts[i];
    const wind=[0,-1,1][i];
    const miss=!landing && direction+wind!==0;
    const end=landing?89:centers[i];
    const mid=landing?85:current+(centers[i]-current)*0.46;
    const points=[[current,level],[mid,landing?level:level+direction*15],[end,landing?65:level+(direction+wind)*15]];
    if(!landing && !miss)points.push([starts[i+1],level]);
    const animation=feather.animate(points.map(([x,y])=>({left:x+'%',top:y+'%'})),{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:1050,easing:'ease-in-out',fill:'forwards'});
    await animation.finished;
    animation.cancel();
    if(!board.isConnected || story.scene!=='rings')return;
    if(landing){finish();return}
    if(!miss){story.rings++;rewardPersist();window.pipAudio?.play('bell')}
    busy=false;
    controls(miss?'Перо задело ободок '+(direction+wind<0?'сверху':'снизу')+'. Попробуй этот участок ещё раз.':'');
  }
  controls();
}
