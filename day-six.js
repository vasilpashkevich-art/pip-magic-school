const sortingRoomBoards = {
  0: {file:'hearth-log', alt:'Полено падает на угли, и камин разгорается.'},
  3: {file:'pike-window', alt:'В свете фонаря за окном проплывает щука.'}
};
function sortingGo(from,to){if(!atSorting()||sortingState().scene!==from)return;sortingState().scene=to;save()}
function sortingChoose(i){const s=sortingState();if(!atSorting()||!['question','all'].includes(s.scene)||!Number.isInteger(i)||!sortingHouses[i])return;s.candidate=i;s.scene='offer';save()}
function sortingConfirm(){const s=sortingState();if(!atSorting()||s.scene!=='offer'||!sortingHouses[s.candidate])return;s.house=s.candidate;s.scene='announce';window.pipAudio?.play('distantBell');save()}
function sortingWear(){if(!atSorting()||sortingState().scene!=='announce')return;sortingState().scarf=true;sortingGo('announce','scarf')}
function turnSortingTile(i){const s=sortingState();if(!atSorting()||s.scene!=='puzzle'||!s.turns[i])return;s.turns[i]=(s.turns[i]+1)%4;window.pipAudio?.play(s.turns[i]?'paper':'bell');if(s.turns.every(v=>v===0))s.scene='crest';save()}
function sortingTiles(s){return '<div class="sorting-grid">'+sortingHouses.map((h,i)=>{
 const angle=s.turns[i]*90,edgeX=i%2?0:64,edgeY=i>1?0:64;
 return '<button aria-label="'+h[6]+(angle?' — повернуть':' — готово')+'" '+(angle?'onclick="turnSortingTile('+i+')"':'disabled')+'><svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate('+angle+' 32 32)"><rect width="64" height="64" fill="'+h[4]+'"/><path d="M'+edgeX+' 32 Q32 32 32 '+edgeY+'" fill="none" stroke="#eacd82" stroke-width="3"/><image href="sorting/icon-'+i+'.webp" x="14" y="10" width="36" height="44"/><path d="M6 6h9M6 6v9" fill="none" stroke="#b89960"/></g></svg></button>'}).join('')+'</div>'}
function imageLakeDock(){return '<img src="lake/scene-1.webp" alt="Огни у причала в окуляре телескопа">'}
function sortingRoom(){const s=sortingState();if(!atSorting()||s.scene!=='room')return;window.pipAudio?.play(sortingHouses[s.house][10]);sortingGo('room','visited')}
function sortingChapter(m){
 const s=sortingState(),marks=depositCount(m,6);
 const gate=GameRules.depositGate(6,s.scene);
 if(gate&&(marks>=gate.required||(m.done.every(Boolean)))){s.scene=gate.next;rewardPersist()}
 const scene=s.scene,h=sortingHouses[s.house],candidate=sortingHouses[s.candidate],name=escapeHTML(state.name||'друг');
 const go=(label,to)=>journeyButton(label,"sortingGo('"+scene+"','"+to+"')");
 const deposit=journeyButton('Выбрать сумму на карте','if(sortingAcceptsDeposit())step(4)');
 let title='',line='',action='',art='',extra='';
 const image=(n,alt)=>'<img class="lake-art" src="sorting/room-'+n+'.webp" alt="'+alt+'">';
 switch(scene){
 case 'welcome':title='Твой факультет';art=image(0,'Большой зал и Распределяющая шляпа');line='Привет, '+name+'! Вчера мы видели Шляпу с порога. Сегодня она поможет тебе выбрать факультет. А вечером мы вместе заглянем в твою гостиную!';action=go('Подойти к Лее','queue');break;
 case 'queue':title='В ожидании своей очереди';line='Лея волнуется: «А если Шляпа ошибётся?» С ней можно поговорить! Пока вызывают других учеников, заглянем в копилку. Там уже '+journeyPaid()+' '+escapeHTML(m.currency)+'. Выбери посильную сумму, отложи её и отметь первый взнос.';action=deposit;break;
 case 'called':title='Шляпа зовёт тебя';line='Слышишь? «'+name+'! Подойди поближе. У меня к тебе одно дело». Кажется, она ждёт именно тебя.';action=go('Примерить Шляпу','puzzle');break;
 case 'puzzle':title='Герб под полями Шляпы';line='Вышивка перекрутилась. Касайся кусочков, чтобы повернуть зверей лапами вниз. Когда золотые нити соединятся, кусочек закрепится.';extra=sortingTiles(s);break;
 case 'crest':title='Четыре части одного герба';line='Каждый зверь на своём месте! Теперь Шляпа хочет узнать кое-что о тебе.';extra=sortingTiles(s);action=go('Послушать Шляпу','question');break;
 case 'question':title='Вечер после уроков';line='Шляпа спрашивает: «Впереди свободный вечер. Чем займёшься?» По ответу она предложит факультет. Окончательный выбор за тобой.';action=sortingHouses.map((v,i)=>journeyButton(v[2],'sortingChoose('+i+')',true)).join('');break;
 case 'offer':title=candidate[0];line='Шляпа говорит: «'+candidate[3]+'»';extra=sortingBadge(s.candidate);action=journeyButton('Это мой факультет','sortingConfirm()')+go('Посмотреть все факультеты','all');break;
 case 'all':title='Выбери свой факультет';line='К какому столу ты хочешь присоединиться? Нажми на название, а затем подтверди свой выбор.';action=sortingHouses.map((v,i)=>journeyButton(v[0],'sortingChoose('+i+')',true)).join('');break;
 case 'announce':title=h[0]+'!';line='За твоим столом поднимают свечи! Держи шарф. Я сам его нёс. Ну… последние три метра.';extra=sortingScarf(s.house);action=journeyButton('Надеть шарф','sortingWear()');break;
 case 'scarf':title='Твой факультетский шарф';line='Шарф теперь можно рассмотреть в рюкзаке. Садись за свой стол. Теперь очередь Леи.';extra=sortingScarf(s.house);action=go('Посмотреть распределение Леи','leiaHat');break;
 case 'leiaHat':case 'leiaVerdict':{
   const listening=scene==='leiaHat';
   title=listening?'Очередь Леи':h[0]+'!';
   art='<img class="leia-portrait" width="660" height="880" src="sorting/leia-hat.webp" alt="Лея на табурете приподнимает край Распределяющей шляпы">';
   line=listening?'Шляпа сползает Лее на глаза. Она приподнимает край, находит тебя за столом и чуть улыбается. В Большом зале становится тихо.':'«'+h[0]+'!» — выкрикивает Шляпа. Лея вскакивает с табурета и спешит к твоему столу.';
   action=listening?go('Послушать Шляпу','leiaVerdict'):go('Подвинуться для Леи','leiaTable');break;
 }
 case 'leiaTable':
   title='Теперь мы вместе!';
   art='<img class="leia-portrait" src="sorting/leia-table-'+s.house+'.webp" alt="Лея садится рядом. Факультет — '+h[0]+'">';
   line='Лея замечает тебя, пробирается вдоль стола и садится рядом. «А я тебя со сцены сразу заметила.» — шепчет она, поправляя новый шарф.';
   action=go('Вместе в гостиную','room');break;
 case 'room':case 'visited':
   title='Твоя гостиная · '+h[0];
   art=image(s.house+1,title);
   const board=sortingRoomBoards[s.house];
   if(scene==='room' && board){
     const preload=new Image();
     preload.src='sorting/'+board.file+'.webp';
   }
   if(scene==='visited'){
     if(board){
       art=`<div class="room-board ${board.file}"><img src="sorting/${board.file}.webp" alt="${board.alt}" onload="this.classList.add('ready')" onerror="this.parentNode.replaceWith(Object.assign(new Image(),{src:'sorting/room-${s.house+1}.webp',className:'lake-art',alt:'Гостиная факультета'}))"></div>`;
     }else if(s.house===1){
       art='<div class="sorting-scope">'+imageLakeDock()+'</div>';
     }else{
       art='<div class="sorting-room effect-'+h[10]+'">'+art+'<i aria-hidden="true"></i></div>';
     }
   }
   line=h[scene==='room'?8:9];
   action=scene==='room'?journeyButton(h[7],'sortingRoom()'):go('Достать карту','map');
   break;
 case 'map':title='Карта в цветах факультета';line='Узнаёшь герб? Теперь он есть и на твоей карте. Остался второй взнос за сегодня. Выбери сумму, которую удобно отложить.';extra=sortingBadge(s.house);action=deposit;break;
 default:title='До завтра, '+name+'!';line=goodbyeSavings(m,6)+' Твой шарф в рюкзаке. Завтра на первом уроке нам понадобится палочка, которую ты выбрал в лавке!';art=image(s.house+1,'Вечер в гостиной');break;
 }
 document.getElementById('journeyShell').innerHTML='<section class="journey-paper lake-scene"><div class="eyebrow">'+chapterProgress(6)+'</div><h2>'+title+'</h2>'+art+pipLine(line)+extra+'</section><div class="journey-actions">'+action+'</div>';
}

