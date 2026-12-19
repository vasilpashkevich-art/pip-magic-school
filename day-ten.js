window.herbologyLesson={
 read:()=>state.herbology?.puzzle,
 write(value){
  if(state.herbology?.scene!=='practice')return;
  state.herbology.puzzle={stage:value.stage,turns:[...value.turns],open:value.open};
  const go=document.getElementById('herbContinue');
  if(go)go.hidden=!(value.stage===3&&value.open);
  rewardPersist();
 },
 finish(){
  const s=state.herbology;
  if(s?.scene!=='practice'||s.puzzle?.stage!==3||!s.puzzle.open)return;
  s.scene='note';save();
 }
};

function herbologyChapter(map){
 const s=Chapters.story(10);
 const gate=GameRules.depositGate(10,s.scene);
 if(gate&&(depositCount(map,10)>=gate.required||map.done.every(Boolean))){
  s.scene=gate.next;rewardPersist();
 }
 const current=s.scene,actions=[];
 let title,line,art,extra='',awaiting=false;
 function move(next){
  if(s.scene!==current||Chapters.active().day!==10)return;
  s.scene=next;save();
 }
 function next(label,dest){actions.push([label,()=>move(dest)])}
 function mark(label){actions.push([label,()=>{if(chapterAcceptsDeposit(10))step(4)}])}
 function choose(pot){
  if(s.scene!=='choice'||s.pot||(pot==='blue'&&schoolBalance()<3))return;
  s.pot=pot;move('carry');
 }
 switch(current){
 case 'path':
  title='По следам вчерашней совы';art='path';line='За завтраком Пип всё поглядывал на заснеженные крыши теплиц. Теперь ты стоишь перед тремя дверями. На одной ручке болтается знакомая бечёвка из совятни. За стеклом кто-то тихо ухает.';
  next('Потянуть за бечёвку','door');break;
 case 'door':
  title='Упрямый засов';art='door';line='Бечёвка поддаётся, дверь — ни на палец. Ты смахиваешь снег и находишь под ручкой полоску льда. Лея достаёт из корзины шерстяную грелку. Изнутри сова с интересом следит за вашей работой.';
  next('Приложить грелку','first');break;
 case 'first':
  title='Пока тает лёд';art='door';line='С железа капает вода. Пип придерживает карту крылом: «Пока ждём, сколько отложишь этим утром?» Ты выбираешь первую сумму дня.';
  mark('Сделать первую отметку');break;
 case 'inside':
  title='Урок начинается с тишины';art='entrance';line='Щёлк! Сова дотягивается клювом до засова. Ты входишь первым. Преподавательница стоит с открытым журналом: «Странно. В это время мне обычно уже мешают вести перекличку». На табличке у горшка выгравированы три ноты.';
  next('Приподнять лист','bud');break;
 case 'bud':
  title='Куда упало солнце';art='first-0';line='Под листом серебристый бутон. Пип садится на латунную ручку, зеркало качается, и на столе вспыхивает солнечный зайчик. Лея замечает, что бутон повернулся вслед за светом.';
  next('Разбудить колокольчики','practice');break;
 case 'practice':
  title='Три солнечные ноты';
  extra='<iframe class="herb-game" title="Разбуди колокольчики" src="greenhouse/index.html?chapter=10&amp;v=1.7.0"></iframe>';
  awaiting=!(s.puzzle?.stage===3&&s.puzzle.open);actions.push(['Прислушаться',()=>herbologyLesson.finish()]);break;
 case 'note':
  title='А кто звякнул под столом?';art='first-3';line='Три цветка замолкают один за другим. Ты уже отступаешь от стола, когда снизу раздаётся четвёртое, совсем тихое «динь». Пип заглядывает за пустой горшок. Там прячется крошечный росток.';
  next('Заглянуть под стол','saucer');break;
 case 'saucer':
  title='Последний солнечный зайчик';art='sprout';line='До ростка ни одно зеркало не достанет. У края скамьи поблёскивает латунное блюдце. Ты подхватываешь его и ловишь отблеск на ободке.';
  next('Подставить блюдце под луч','gift');break;
 case 'gift':
  title='Четвёртый голос';art='sprout';line='Лепесток раскрывается набок. «Вот этот мне нравится, — шепчет Пип. — Такой же музыкальный, как я». Преподавательница высыпает на ладонь немного земли: «Раз уж ты его услышал, возьми себе. Поселишь у окна?»';
  next('Подобрать горшочек','choice');break;
 case 'choice':
  title='У садовника';art='round-pots';line='Для ростка подойдут оба горшка. Глиняный садовник отдаёт бесплатно. Синий, с золотыми крапинками, стоит 3 галеона. В кошельке у тебя '+coinText(schoolBalance())+'.';
  actions.push(['Взять глиняный · бесплатно',()=>choose('clay')],['Купить синий · 3 галеона',()=>choose('blue'),schoolBalance()<3]);break;
 case 'carry':
  title='Дорога обратно';line='Ты приминаешь землю и устраиваешь колокольчик в '+(s.pot==='blue'?'синем глазурованном':'глиняном')+' горшочке. По дороге Лея придерживает дверь, а Пип пытается идти в такт тихому звону. Твой шарф уже оттаял к тому времени, как вы добираетесь до своей гостиной.';
  art=s.pot==='blue'?'blue':'clay';next('Войти в свою гостиную','room');break;
 case 'room':
  title='Место у окна';extra=gardenRoomFrame();awaiting=s.room==='empty';actions.push(['Достать карту',()=>gardenStay.finish()]);break;
 case 'second':
  title='Вечерняя отметка';line='Колокольчик покачивается у окна. Лея раскрывает карту и рисует цветок на полях. Пип протягивает печать: «Утреннюю сумму ты уже отложил. Какую отметим вечером?»';
  art=s.pot==='blue'?'blue':'clay';mark('Сделать вторую отметку');break;
 case 'done':{
  const total=map.done.filter(Boolean).length;
  title=total===GameRules.cells/2?'Ровно половина пути':'Тихий звон у окна';
  line=total===GameRules.cells/2?'Помнишь, как ты выбирал первую сумму? Посмотри на печати — ты сам закрыл половину карты!':'Слышишь? Это твой колокольчик на подоконнике. Давай посмотрим, сколько уже собрано.';
  const summary=total===GameRules.cells/2?'10 дней · '+total+' взносов · ':'';
  extra='<p>'+summary+total+' из '+GameRules.cells+' ячеек</p><p><strong>Уже накоплено '+journeyPaid().toLocaleString('ru-RU')+' из '+Number(map.goal).toLocaleString('ru-RU')+' '+escapeHTML(map.currency)+'</strong></p>'+gardenRoomFrame();break}
 }
 const shell=document.getElementById('journeyShell');
 const photo=art==='blue'?'common-room/lesson-blue.webp':art==='clay'?'common-room/lesson-clay.webp':art?'greenhouse/'+art+'.webp':null;
 shell.innerHTML='<section class="journey-paper herb-day"><div class="eyebrow">'+chapterProgress(10)+'</div><h2>'+title+'</h2>'+(photo?'<img class="herb-photo" src="'+photo+'" alt="'+title+'">':'')+(line?pipLine(line):'')+extra+'</section><div class="journey-actions"></div>';
 for(const [label,action,disabled] of actions){
  const b=document.createElement('button');b.className='primary';b.textContent=label;b.disabled=!!disabled;b.onclick=action;
  if(current==='practice'||current==='room'){b.id='herbContinue';b.hidden=awaiting}
  shell.lastElementChild.append(b);
 }
}
