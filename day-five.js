function lakeFinishedArt(){return '<div class="lake-sketch">'+lakePicture(2,'Наша переправа: золотая линия от фонаря через арку к башне')+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M26 70 Q37 68 50 49 T68 22" fill="none" stroke="#ad731d" stroke-width=".8" stroke-dasharray="2 1"/></svg></div>'}
const lakePoints=[[.26,.70],[.50,.49],[.68,.22]];
function atLake(){return !!state.lakeTest||(!state.trolleyTest&&!state.stationTest&&!state.chapterTwoPreview&&state.trolleyStory?.scene==='done'&&challengeDay()>=5)}
function lakeState(){return state.lakeTest||(state.lakeStory??={scene:'station'})}
function lakeAcceptsDeposit(){return atLake()&&['pier','shelter'].includes(lakeState().scene)}
function lakeGo(from,to){if(!atLake()||lakeState().scene!==from)return;lakeState().scene=to;if(to==='pier')window.pipAudio?.play('water');if(to==='shelter')window.pipAudio?.play('distantBell');save()}
function lakeDeposit(){if(!lakeAcceptsDeposit())return;if(state.lakeTest){lakeState().marks++;save()}else step(4)}
function startLakeTest(){state.lakeTest={scene:'station',marks:0};openJourney()}
function lakePicture(n,alt){return '<img class="lake-art" src="lake/scene-'+n+'.webp" alt="'+alt+'">'}
function lakeDrawing(){showMenuSheet('<h2>Наша переправа</h2>'+lakeFinishedArt())}
function lakeChapter(m){
 const s=lakeState(),test=!!state.lakeTest,marks=test?s.marks:depositCount(m,5);
 if((s.scene==='pier'&&marks>=1)||(s.scene==='shelter'&&marks>=2)||(m?.done?.every(Boolean)&&!test&&lakeAcceptsDeposit())){s.scene=s.scene==='pier'?'ready':'gate';rewardPersist()}
 const scene=s.scene, name=escapeHTML(state.name||'друг'),go=(label,to)=>journeyButton(label,"lakeGo('"+scene+"','"+to+"')");
 const deposit=journeyButton(test?'Имитировать взнос':'Выбрать сумму на карте','lakeDeposit()');
 let title='',line='',action='',picture='';
 switch(scene){
 case 'station': title='Огни на озере';line='Привет, '+name+'! Помнишь огни за окном поезда? Вон он, Хогвартс! Лея уже нашла нашу лодку. Сегодня ты у руля. А я сяду подальше от воды.';picture=lakePicture(0,'Пип и Лея на заснеженной станции');action=go('Спуститься к лодкам','pier');break;
 case 'pier':title='У причала';line=(test?'Пока Лея зажигает фонарь, заглянем в копилку.':'В твоей копилке '+journeyPaid()+' из '+m.goal+' '+escapeHTML(m.currency)+'.')+' Выбери посильную сумму, положи её в свою копилку и отметь первый взнос за сегодня.';picture=lakePicture(1,'Лея зажигает фонарь в лодке');action=deposit;break;
 case 'ready':title='Фонарь зажжён';line='Видишь пары фонарей? Между ними глубоко. Веди лодку пальцем, а у пристани отпусти руль.';picture=lakePicture(1,'Лодка на воде');action=go('Взяться за руль','crossing');break;
 case 'crossing':title='Огни на озере';line='Веди лодку между фонарями. Под аркой течение потянет вправо.';picture='<canvas id="lakeWater" class="lake-play" width="360" height="420" tabindex="0" aria-label="Управляй лодкой пальцем или стрелками"></canvas>';break;
 case 'sketch':title='Альбом Леи';line='Лея нарисовала фонарь, арку и башню. Проведи путь снизу вверх: коснись фонаря, проведи через арку к башне.';picture='<div class="lake-sketch">'+lakePicture(2,'Три рисунка в альбоме Леи')+'<canvas id="lakeInk" width="360" height="450" aria-label="Соедини три рисунка" tabindex="0"></canvas></div>';break;
 case 'drawing':title='Наша переправа';line='Лея дорисовала мои глаза. Неужели под аркой они и правда были такими круглыми? Возьми рисунок на память!';picture=lakeFinishedArt();action=go('Подняться к замку','shelter');break;
 case 'shelter':title='Под навесом';line='Мы уже у замка! Пока остальные лодки причаливают, сделаем второй взнос. Выбери на карте сумму, которую удобно добавить сегодня.';picture=lakePicture(3,'Закрытые ворота замка');action=deposit;break;
 case 'gate':title='У ворот';line='Лея взялась за левое кольцо. Возьмись за правое — откроем вместе!';picture=lakePicture(3,'Два кольца на дубовых воротах');action=journeyButton('Открыть ворота',"openLakeGate()");break;
 case 'hall':title='На пороге Большого зала';line='Видишь шляпу на табурете? Она только что повернулась к тебе! Завтра она поможет тебе выбрать факультет.';picture=lakePicture(4,'Распределяющая шляпа в Большом зале');action=go('Завершить пятый день','done');break;
 default:title='До завтра, '+name+'!';line=(test?'Оба учебных взноса отмечены.':goodbyeSavings(m,5))+' Сегодня ты провёл нас через озеро. Рисунок Леи ждёт тебя в рюкзаке, а завтра увидимся у Шляпы.';picture=lakePicture(4,'Свечи Большого зала');break;
 }
 const shell=document.getElementById('journeyShell');shell.innerHTML=(test?'<aside class="preview-banner">Тест главы 5 '+journeyButton('Выйти из теста','delete state.lakeTest;openJourney()',true)+'</aside>':'')+'<section class="journey-paper lake-scene"><div class="eyebrow">День 5 из 20</div><h2>'+title+'</h2>'+picture+pipLine(line)+'</section><div class="journey-actions">'+action+'</div>';
 if(scene==='crossing')lakeBoat();if(scene==='sketch')lakeSketch();
}
function openLakeGate(){if(lakeState().scene!=='gate')return;window.pipAudio?.play('gate');lakeGo('gate','hall');document.querySelector('.lake-art')?.animate([{opacity:0},{opacity:1}],{duration:900})}
function lakeBoat(){
 const c=document.getElementById('lakeWater'),g=c.getContext('2d');let x=180,target=x,dist=0,last=0,active=false,docked=false;
 const lanes=[180,112,215,146,238,175],boatY=350;
 function draw(now){if(!c.isConnected)return;const dt=Math.min(.045,(now-last)/1000||0);last=now;
 if(active&&!document.hidden&&!document.querySelector('dialog[open],#menuSheet:not(.hidden)')){x+=(target-x)*Math.min(1,dt*9);if(dist>365&&dist<630)x+=dt*16;const next=dist+dt*68;let blocked=false;
 lanes.forEach((lane,i)=>{const y=boatY-130-i*150+next;if(Math.abs(y-boatY)<10&&Math.abs(x-lane)>52)blocked=true});if(!blocked){if(Math.floor(next/95)>Math.floor(dist/95)&&dist<995)window.pipAudio?.play('oar');dist=Math.min(1000,next)}}
 const grad=g.createLinearGradient(0,0,0,420);grad.addColorStop(0,'#14223a');grad.addColorStop(1,'#275468');g.fillStyle=grad;g.fillRect(0,0,360,420);
 for(let i=0;i<32;i++){const y=(i*19+dist)%435;g.strokeStyle='#7faeba55';g.beginPath();const xx=(i*71)%340;g.moveTo(xx,y);g.quadraticCurveTo(xx+8,y+3,xx+16,y);g.stroke()}
 lanes.forEach((lane,i)=>{const y=boatY-130-i*150+dist;if(y<0||y>420)return;
 if(i===3){g.strokeStyle='#6d7478';g.lineWidth=12;g.beginPath();g.arc(lane,y+12,69,Math.PI,2*Math.PI);g.stroke();g.lineWidth=1}
 for(const side of [-1,1]){const xx=lane+side*58;g.shadowColor='#ffbf5b';g.shadowBlur=15;g.fillStyle='#ffdc8c';g.fillRect(xx-4,y-8,8,12);g.shadowBlur=0;g.fillStyle='#473023';g.fillRect(xx-2,y+4,4,10)}});
 if(dist>850){g.fillStyle='#936c48';g.fillRect(222,dist-680,138,20)}
 g.fillStyle='#a57449';g.strokeStyle='#f0c582';g.beginPath();g.moveTo(x,boatY-27);g.quadraticCurveTo(x+25,boatY,x+11,boatY+26);g.lineTo(x-11,boatY+26);g.quadraticCurveTo(x-25,boatY,x,boatY-27);g.fill();g.stroke();
 g.fillStyle='#fff0c4';g.font='16px Georgia';g.textAlign='center';g.fillText(!active?'Коснись воды, чтобы отплыть':dist>=1000?'Подведи лодку к причалу справа и отпусти':dist>360&&dist<630?'Под аркой течение сильнее':'Держись между огнями',180,29);
 requestAnimationFrame(draw)}
 function steer(e){const r=c.getBoundingClientRect();target=Math.max(16,Math.min(344,(e.clientX-r.left)*360/r.width))}
 c.onpointerdown=e=>{active=true;steer(e);c.setPointerCapture(e.pointerId);window.pipAudio?.play('oar')};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))steer(e)};
 function dock(){if(!docked&&dist>=1000&&x>212){docked=true;window.pipAudio?.play('oar');lakeGo('crossing','sketch')}}
 c.onpointerup=dock;c.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();active=true;target=Math.max(16,Math.min(344,target+(e.key==='ArrowLeft'?-22:e.key==='ArrowRight'?22:0)));dock()}};requestAnimationFrame(draw)
}
function lakeSketch(){
 const c=document.getElementById('lakeInk'),g=c.getContext('2d'),pts=lakePoints.map(([x,y])=>[x*360,y*450]);let n=0;
 function mark(){const [x,y]=pts[n];if(n){g.strokeStyle='#a26818';g.lineWidth=4;g.beginPath();g.moveTo(...pts[n-1]);g.lineTo(x,y);g.stroke()}g.fillStyle='#f9cd63';g.beginPath();g.arc(x,y,7,0,2*Math.PI);g.fill();if(++n===3){lakeState().drawing=true;lakeGo('sketch','drawing')}else guide()}
 function guide(){g.strokeStyle='#fff0b0';g.lineWidth=3;g.beginPath();g.arc(...pts[n],14,0,2*Math.PI);g.stroke()}
 function hit(e){if(n>=3)return;const r=c.getBoundingClientRect();if(Math.hypot((e.clientX-r.left)*360/r.width-pts[n][0],(e.clientY-r.top)*450/r.height-pts[n][1])<40)mark()}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);hit(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))hit(e)};c.onkeydown=e=>{if(n<3&&['Enter',' '].includes(e.key)){e.preventDefault();mark()}};guide()
}
