const falconBoardMarkup=`<svg id="falconBoard" viewBox="0 0 300 488" role="group" aria-label="Бронзовый механизм с тремя поворотными дисками">
<defs><linearGradient id="plate" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#805c3d"/><stop offset=".45" stop-color="#38281d"/><stop offset=".75" stop-color="#715039"/><stop offset="1" stop-color="#30231e"/></linearGradient><radialGradient id="disc" cx=".35" cy=".25"><stop stop-color="#997348"/><stop offset="1" stop-color="#513722"/></radialGradient><pattern id="grain" width="72" height="72" patternUnits="userSpaceOnUse"><image href="castle/88b02805fa.webp" width="72" height="72" opacity=".32"/></pattern></defs>
<rect x="2" y="2" width="296" height="484" rx="18" fill="url(#plate)" stroke="#d3ac69" stroke-width="3"/><rect x="7" y="7" width="286" height="474" rx="15" fill="url(#grain)" stroke="#976e46"/>
<g data-falcon="tracks"></g><g data-falcon="wheels"></g><g data-falcon="medals"></g>
</svg>`;
function mountFalconBoard(shell,story){

const ns='http://www.w3.org/2000/svg';
function element(tag,attrs,parent){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);parent.appendChild(el);return el}
const by=id=>shell.querySelector('[data-falcon="'+id+'"]');
function channel(parent,d){element('path',{d,class:'cut'},parent);return element('path',{d,class:'light'},parent)}
const rails=[
 'M150 476V438','M100 388H57Q42 388 42 373V283Q42 268 57 268H100','M150 218V198','M200 148H235Q252 148 252 132V72','M150 98V72','M100 148H65Q48 148 48 132V72'
].map(d=>channel(by('tracks'),d));
const names=['Нижний диск','Средний диск','Верхний диск'];
const wheels=[388,268,148].map((y,i)=>{
 const g=element('g',{transform:'translate(150 '+y+')',class:'wheel',role:'button',tabindex:'0','aria-label':names[i]},by('wheels'));
 element('circle',{r:50,class:'rim',fill:'url(#disc)'},g);element('circle',{r:48,fill:'url(#grain)'},g);
 const feed=i===2?channel(g,'M0 50V0'):null;
 const rotor=element('g',{class:'rotor'},g);
 const light=channel(rotor,i===2?'M0 0H50':'M0 50V17Q0 0 17 0H50');
 if(i===2)element('circle',{r:6,fill:'#cfa968',stroke:'#674228'},rotor);
 g.onclick=()=>turn(i);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();turn(i)}};
 return {g,rotor,light,feed};
});
const medals=[['Луна',48,'castle/4cc23a5f76.webp'],['Сокол',150,'castle/97261679ae.webp'],['Ключ',252,'castle/4c6a46a18c.webp']].map(([name,x,src])=>{
 const g=element('g',{'aria-label':name},by('medals'));element('circle',{cx:x,cy:43,r:32,fill:'#513722',class:'rim'},g);
 element('image',{href:src,x:x-29,y:14,width:58,height:58,style:'clip-path:circle(50%)'},g);return g;
});
const turns=story.turns; let won=false;
function turn(i){if(won)return;turns[i]++;rewardPersist();render()}
function illuminate(el,on){el.style.opacity=on?'1':'0'}
function render(){
 const [a,b,c]=turns.map(n=>n%4);
 const lower=a===1,middle=lower&&b===2;
 const destination=middle?[2,-1,0,1][c]:-1;
 won=destination===1;
 const lit=[true,lower,middle,destination===2,won,destination===0];
 rails.forEach((rail,i)=>illuminate(rail,lit[i]));
 wheels.forEach(({g,rotor,light,feed},i)=>{
 if(feed)illuminate(feed,middle);
 rotor.style.transform='rotate('+turns[i]*90+'deg)';
 illuminate(light,[a===0||lower,lower&&(b===1||b===2),middle][i]);
 g.setAttribute('aria-disabled',String(won));
 });
 medals.forEach((m,i)=>m.classList.toggle('lit-medal',destination===i));
 by('status').textContent=won?'Сокол расправляет крылья. Лестница встала на место!':destination===2?'За дверью звякают ключи. Кладовка! Поверни верхний диск.':destination===0?'В нише под луной стоит телескоп. Дама с соколом ждёт на другом балконе.':middle?'Свет дошёл до стрелки. К какому знаку её повернуть?':lower?'Свет обогнул нижний диск. Проследи, куда идёт канавка на среднем.':'Пип: «Видишь, где погас свет? Нам нужен путь к соколу».';
 by('continue').hidden=!won;
}
by('continue').onclick=()=>{if(won)castleGo('puzzle','restored')};
render();
}
function castleGo(from,to){
 const story=Chapters.story(7);
 if(Chapters.active().day!==7 || story.scene!==from)return;
 if(to==='gap')window.pipAudio?.play('gate');
 if(to==='restored')window.pipAudio?.play('distantBell');
 story.scene=to;
 save();
}
function castleChapter(map){
 const story=Chapters.story(7);
 const gate=GameRules.depositGate(7,story.scene);
 if(gate && (depositCount(map,7)>=gate.required || map.done.every(Boolean))){
   story.scene=gate.next; rewardPersist();
 }
 const scene=story.scene;
 const go=(label,to)=>journeyButton(label,"castleGo('"+scene+"','"+to+"')");
 const deposit=journeyButton('Выбрать сумму на карте','if(chapterAcceptsDeposit(7))step(4)');
 const savedHouse=state.sortingStory?.house;
 const house=sortingHouses[savedHouse]?savedHouse:0;
 const wand=schoolInventory().wand;
 let title='',line='',action='',picture='',item='';
 switch(scene){
 case 'morning':
  title='Утро в гостиной · '+sortingHouses[house][0];picture='morning-'+house;
  line='Доброе утро, '+escapeHTML(state.name||'друг')+'! Вчера Шляпа посадила вас с Леей за один стол. А сегодня я уже нашёл окно. Дважды! Лея ждёт с расписанием. Посмотрим, куда идти на первый урок?';
  action=go('Посмотреть расписание','schedule'); break;
 case 'schedule':
  title='Расписание первокурсников';picture='schedule';
  line='«Сбор у портрета дамы с соколом». Лея показывает на полосатое перо рядом со строчкой. «Во сколько — написали. А где живёт эта дама, видимо, знают все, кроме нас».';
  action=go('Взять палочку','wand');break;
 case 'wand':
  title='Палочка из лавки';item=journeyArt['wand'+wand]||'packed-wand.webp';
  line=(wand===1?'Ты узнаёшь резную рукоять на ощупь. ':wand===0?'В футляре лежит твоя классическая палочка. ':'Твоя палочка лежит в футляре. ')+'Лея сворачивает расписание и берёт фонарь. За дверью что-то скрежещет. «Надеюсь, это не наш класс переезжает!»';
  action=go('Убрать палочку в карман','first');break;
 case 'first':
  title='Первая отметка дня';picture='savings';
  line='Пока Лея застёгивает мантию, откроем карту. Сколько тебе удобно отложить сегодня утром? После отметки отправимся искать даму с соколом.';action=deposit;break;
 case 'stairs':
  title='Дама с соколом';picture='stairs';line='Лея поднимает фонарь. «Вон она, на верхнем балконе! Посмотри на перья сокола — такие же полоски, как в расписании». Я слетаю наверх и встречу вас там.';
  action=go('Подойти к лестнице','gap');break;
 case 'gap':
  title='Ступенька уезжает';picture='gap';
  line='Щёлк! Пролёт отплывает влево. Лея успевает убрать ногу. Я уже машу вам с балкона… Ой. Забыл, что у вас лапы по земле ходят. Видишь три диска у перил?';
  action=go('Осмотреть механизм','plate');break;
 case 'plate':
  title='Выемка в бронзе';picture='plate';
  line='Лея освещает перила фонарём. На бронзе — неглубокая выемка со следами от палочек. Твоя как раз помещается. Попробуем разбудить механизм?';
  action=go('Коснуться пластины палочкой','puzzle');break;
 case 'puzzle':
  title='Путь к соколу';line='Касание поворачивает диск на четверть оборота вправо. Проследи, где остановился свет. Нам нужен выход к соколу.';break;
 case 'restored':
  title='Путь открыт';picture='restored';
  line='Сокол расправляет крылья. Лея оборачивается с балкона. «Видишь окно с треснувшим синим стеклом? Запомним его на обратную дорогу».';
  action=go('Подойти к портрету','portal');break;
 case 'portal':
  title='За золотой рамой';picture='portal';
  line='Дама приоткрывает раму. «Первокурсники? Тогда вам сюда. И заберите сову. Она уже третий раз пытается познакомиться с моим соколом».';
  action=go('Пройти за раму','gallery');break;
 case 'gallery':
  title='Галерея у класса чар';picture='gallery';
  line='За портретом сразу тише. В конце галереи — дубовая дверь с медной табличкой. До звонка ещё несколько минут. Лея устраивается на подоконнике с карандашом.';
  action=go('Рассмотреть рисунок','drawing');break;
 case 'drawing':
  title='Дорога глазами Леи';picture='drawing';
  line='Синее окно, соколиное перо, дверь класса. А возле пера круглая сова. «Иначе как мы вспомним, кого чуть не оставили в картине?» — шепчет Лея.';
  action=go('Присесть рядом','second');break;
 case 'second':
  title='До звонка ещё минута';picture='savings';line='Пока ждём, можно сделать вторую отметку. Выбери удобную сумму, отложи её в свою копилку и подтверди ячейку на карте.';action=deposit;break;
 case 'done':
  title='Звонок на чары';picture='bell';
  line=goodbyeSavings(map,7)+' Ты сам собрал лестницу и нашёл класс! «Палочки приготовили?» — слышится из-за двери. Белое перо вылетает в коридор и садится мне на макушку. Завтра на уроке узнаем, как это вышло.';break;
 }
 if(house!==0 && ['stairs','gap','restored'].includes(picture))picture+='-pov';
 const src=item||(picture?'castle/'+picture+'.webp':'');
 const art=src?'<img class="castle-art" src="'+src+'" alt="'+title+'">':'';
 const puzzle=scene==='puzzle'?falconBoardMarkup+'<p data-falcon="status" role="status"></p><button hidden data-falcon="continue">Подняться с Леей</button>':'';
 const shell=document.getElementById('journeyShell');
 shell.innerHTML='<section class="journey-paper"><div class="eyebrow">'+chapterProgress(7)+'</div><h2>'+title+'</h2>'+art+pipLine(line)+puzzle+'</section><div class="journey-actions">'+action+'</div>';
 if(scene==='puzzle')mountFalconBoard(shell,story);
}
