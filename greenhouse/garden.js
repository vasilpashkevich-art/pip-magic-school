'use strict';
const byId=id=>document.getElementById(id);
const titles=['Теплица на рассвете','Первый колокольчик','Два отражения','Лист на пути'];
const prompts=['Пип: «Видишь серебряный бутон у окна? Подойдём поближе».','Пип: «Коснись круглого зеркала. Солнечный зайчик поднимется со стола».','Пип: «Поверни зеркало, на которое падает свет. Передай луч второму зеркалу, а от него — бутону».','Пип: «Лист заслонил цветок. Боковое зеркало у края стола поможет обойти его».'];
const lesson=window.parent!==window&&new URLSearchParams(location.search).get('chapter')==='10'?parent.herbologyLesson:null;
const storage='pip-greenhouse-test-v1';
const start=()=>({stage:0,turns:[0,0,0],open:false});
let game=start(),busy=false,sequence=0,audio;
try{
 const s=lesson?lesson.read():JSON.parse(localStorage.getItem(storage));
 if(s&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=3&&typeof s.open==='boolean'&&Array.isArray(s.turns)&&s.turns.length===3&&s.turns.every(n=>Number.isInteger(n)&&n>=0&&n<3))game=s;
}catch{}
function save(){if(lesson){lesson.write(game);return}try{localStorage.setItem(storage,JSON.stringify(game))}catch{}}
function chime(){
 try{
  audio??=new AudioContext();audio.resume().catch(()=>{});
  const t=audio.currentTime;
  const notes=[659,784,988];
  const melody=game.stage===3?notes:[notes[game.stage-1]];
  melody.forEach((hz,i)=>{const o=audio.createOscillator(),g=audio.createGain();const at=t+.25*i;o.frequency.value=hz;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.09,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+1);o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+1.05)});
 }catch{}
}
const points={sun:[2,12],a:[21,66],b:[66,70],c:[26,27],bud:[76,26],leaf:[71,50],low:[45,96],left:[3,79],right:[97,81],top:[42,3],edge:[5,42]};
function route(){
 const [a,b,c]=game.turns;
 const path=['sun','a'];
 path.push(['low','b','left'][a]);
 if(path.at(-1)==='b'){
  const paths=game.stage===2?['right','top','bud']:['leaf','right','c'];
  path.push(paths[b]);
 }
 if(path.at(-1)==='c')path.push(['edge','bud','top'][c]);
 return path;
}
function drawRay(){
 const path=route(), end=points[path.at(-1)];
 byId('ray').setAttribute('points',path.map(key=>points[key].join(',')).join(' '));
 byId('spot').setAttribute('cx',end[0]);byId('spot').setAttribute('cy',end[1]);
}
const loaded=new Map();
function ready(src){
 if(!loaded.has(src)){
  const img=new Image();img.src=src;
  loaded.set(src,img.decode().then(()=>img).catch(err=>{loaded.delete(src);throw err}));
 }
 return loaded.get(src);
}
function controls(){
 const area=byId('mirrors');area.replaceChildren();
 const count=game.stage;
 for(let i=0;i<count;i++){
  const button=document.createElement('button');
  button.className='mirror';button.disabled=busy||game.open;
  button.setAttribute('aria-label',['Повернуть первое зеркало','Повернуть второе зеркало','Повернуть боковое зеркало'][i]);
  if(count===1){button.classList.add('first-hit');if(!game.open)button.classList.add('pulse')}
  else{
   const [x,y]=points[['a','b','c'][i]];
   Object.assign(button.style,{left:x+'%',top:y+'%',width:'19%',height:'26%'});
   const img=new Image();img.src='mirror.webp';img.alt='';
   button.style.setProperty('--tilt',[-20,0,20][game.turns[i]]+'deg');button.append(img);
  }
  button.onclick=()=>turn(i);area.append(button);
 }
}
function render(){
 const {stage,open}=game,table=stage>=2;
 byId('title').textContent=titles[stage];
 byId('count').textContent='Раскрыто '+(stage?stage-1+Number(open):0)+' из 3';
 byId('bench').className=stage?'table':'intro';
 const scene=byId('scene');scene.src=stage===0?'entrance.webp':table?'bench.webp':'first-'+(open?3:0)+'.webp';
 scene.alt=stage===0?'Зимняя теплица с Леей и Пипом':table?'Рабочий стол в теплице':open?'Первый колокольчик раскрылся':'Зеркало направляет луч мимо бутона';
 byId('light').toggleAttribute('hidden',!table);byId('leaf').hidden=stage!==3;byId('plant').hidden=!table;
 if(table){byId('plant').src=open?'bell.webp':'bud.webp';byId('plant').alt=open?'Раскрывшийся колокольчик':'Закрытый бутон';drawRay()}
 controls();
 byId('hint').textContent=open?['','Первый цветок тихо звенит. Перейдём к соседнему горшку?','Второй бутон раскрылся. Остался ещё один.','Все три колокольчика раскрылись. Теплица проснулась!'][stage]:prompts[stage];
 byId('next').hidden=stage!==0&&(!open||stage===3);
 byId('next').textContent=['Подойти к столу','Ко второму цветку','К третьему цветку'][stage]||'';
 byId('again').hidden=Boolean(lesson)||stage===0;
 if(stage===1&&!open)for(let i=1;i<=3;i++)ready('first-'+i+'.webp').catch(()=>{});
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function turn(i){
 if(busy||game.open)return;
 try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}
 const token=sequence;
 if(game.stage===1){
  busy=true;controls();
  try{
   await Promise.all([1,2,3].map(n=>ready('first-'+n+'.webp')));
   for(const n of [1,2]){
    if(token!==sequence)return;
    byId('scene').src='first-'+n+'.webp';await wait(n===1?300:380);
   }
  }catch{if(token===sequence){busy=false;render();byId('hint').textContent='Попробуй ещё раз коснуться зеркала.'}return}
 }else{
  game.turns[i]=(game.turns[i]+1)%3;save();drawRay();controls();
  const end=route().at(-1);
  if(end!=='bud'){byId('hint').textContent=end==='leaf'?'Луч упёрся в лист. Куда его можно отразить?':'Свет изменил направление. Посмотри, где он заканчивается.';return}
  busy=true;byId('hint').textContent='Свет коснулся бутона…';await wait(380);
 }
 if(token!==sequence)return;
 game.open=true;busy=false;save();chime();render();
}
byId('next').onclick=()=>{
 if(game.stage>=3||(game.stage>0&&!game.open))return;
 game.stage++;game.turns=[0,0,0];game.open=false;save();render();
};
byId('again').onclick=()=>{sequence++;busy=false;game=start();save();render()};
if(game.stage>=2&&!game.open&&route().at(-1)==='bud'){game.open=true;save()}
render();
