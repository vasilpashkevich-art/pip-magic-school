const sortingHouses=[["Гриффиндор","Тайный ход","Разведаю тайный ход","Тебя манит неизвестность. За столом гриффиндорцев ты быстро найдёшь компанию.","#802439","#e7ad45","Лев","Подложить полено","В камине осели угли. Положи сухое полено между ними.","Огонь разгорелся. Пип задремал в кресле, а на стене качается тень его хохолка.","hearth"],["Когтевран","Загадка","Разгадаю старинную загадку","Ты хочешь докопаться до ответа. В Когтевране любят такие вопросы.","#204367","#c69252","Орёл","Навести телескоп","У окна стоит телескоп. Поверни его к озеру — узнаешь огни внизу?","В круглом стекле видна вчерашняя пристань. Одинокий фонарь всё ещё горит.","tower"],["Пуффендуй","Друг","Помогу другу освоиться","Ты сразу замечаешь того, кому нужна поддержка. В Пуффендуе это ценят.","#b78627","#292721","Барсук","Налить чай","На столе стоит чайник с мятой. Осталась одна пустая чашка.","От чашки поднимается пар. Девочка за столом подвигает тебе стул: «Мы оставили место!»","tea"],["Слизерин","Команда","Соберу команду для школьного кубка","Ты видишь цель и уже думаешь, кого позвать с собой. Пожалуй, тебе к слизеринцам.","#1d5848","#b9c9c7","Змея","Поднести фонарь","За тёмным стеклом колышется вода. Поднеси фонарь к окну.","За стеклом медленно проплывает огромная рыба. Пип молча отступает на шаг.","underwater"]];
function atSorting(){return !state.chapterTwoPreview&&!state.stationTest&&!state.trolleyTest&&!state.lakeTest&&state.lakeStory?.scene==='done'&&challengeDay()>=6}
function sortingState(){return state.sortingStory??={scene:'welcome',turns:[1,3,2,1]}}
function sortingAcceptsDeposit(){return atSorting()&&['queue','map'].includes(sortingState().scene)}
function sortingGo(from,to){if(!atSorting()||sortingState().scene!==from)return;sortingState().scene=to;save()}
function sortingChoose(i){const s=sortingState();if(!atSorting()||!['question','all'].includes(s.scene)||!Number.isInteger(i)||!sortingHouses[i])return;s.candidate=i;s.scene='offer';save()}
function sortingConfirm(){const s=sortingState();if(!atSorting()||s.scene!=='offer'||!sortingHouses[s.candidate])return;s.house=s.candidate;s.scene='announce';window.pipAudio?.play('distantBell');save()}
function sortingWear(){if(!atSorting()||sortingState().scene!=='announce')return;sortingState().scarf=true;sortingGo('announce','scarf')}
function sortingBadge(i,small=false){const kind=small?'icon':'shield';return '<img src="sorting/'+kind+'-'+i+'.webp" alt="Герб факультета '+sortingHouses[i][0]+'" style="display:block;width:'+(small?'26px':'min(52%, 160px)')+';height:auto;max-height:'+(small?'30px':'180px')+';object-fit:contain;margin:'+(small?'0':'12px auto')+'">';}
function sortingRibbon(){const el=document.getElementById('houseRibbon'),i=state.sortingStory?.house;if(!el)return;el.hidden=!sortingHouses[i];if(!el.hidden){el.innerHTML=sortingBadge(i,true)+' '+sortingHouses[i][0];el.style.backgroundColor=sortingHouses[i][4]}}
function sortingScarf(i){return '<img class="sorting-scarf" src="sorting/scarf-'+i+'.webp" alt="Полосатый шарф. Герб факультета — '+sortingHouses[i][6].toLowerCase()+'">'}
function inspectSortingScarf(){const s=state.sortingStory;if(s?.scarf)showMenuSheet('<h2>'+sortingHouses[s.house][0]+'</h2>'+sortingScarf(s.house))}
function turnSortingTile(i){const s=sortingState();if(!atSorting()||s.scene!=='puzzle'||!s.turns[i])return;s.turns[i]=(s.turns[i]+1)%4;window.pipAudio?.play(s.turns[i]?'paper':'bell');if(s.turns.every(v=>v===0))s.scene='crest';save()}
function sortingTiles(s){return '<div class="sorting-grid">'+sortingHouses.map((h,i)=>{
 const angle=s.turns[i]*90,edgeX=i%2?0:64,edgeY=i>1?0:64;
 return '<button aria-label="'+h[6]+(angle?' — повернуть':' — готово')+'" '+(angle?'onclick="turnSortingTile('+i+')"':'disabled')+'><svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate('+angle+' 32 32)"><rect width="64" height="64" fill="'+h[4]+'"/><path d="M'+edgeX+' 32 Q32 32 32 '+edgeY+'" fill="none" stroke="#eacd82" stroke-width="3"/><image href="sorting/icon-'+i+'.webp" x="14" y="10" width="36" height="44"/><path d="M6 6h9M6 6v9" fill="none" stroke="#b89960"/></g></svg></button>'}).join('')+'</div>'}
function imageLakeDock(){return '<img src="lake/scene-1.webp" alt="Огни у причала в окуляре телескопа">'}
function sortingRoom(){const s=sortingState();if(!atSorting()||s.scene!=='room')return;window.pipAudio?.play(sortingHouses[s.house][10]);sortingGo('room','visited')}
function sortingChapter(m){
 const s=sortingState(),marks=depositCount(m,6);
 if((s.scene==='queue'&&(marks>=1||m.done.every(Boolean)))||(s.scene==='map'&&(marks>=2||m.done.every(Boolean)))){s.scene=s.scene==='queue'?'called':'done';rewardPersist()}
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
 case 'leiaHat':
   title='Очередь Леи';art=image(0,'Распределяющая шляпа в Большом зале');
   line='Лея садится на табурет. Шляпа сползает ей на глаза, на секунду задумывается и громко объявляет: «'+h[0]+'!»';
   action=go('Подвинуться на скамье','leiaTable');break;
 case 'leiaTable':
   title='Теперь мы вместе!';
   art='<img class="lake-art" src="sorting/leia-table-'+s.house+'.webp" alt="Лея садится рядом. Факультет — '+h[0]+'">';
   line='Лея замечает тебя, пробирается вдоль стола и садится рядом. «Я так надеялась, что мы попадём вместе!» — шепчет она, поправляя новый шарф.';
   action=go('Вместе в гостиную','room');break;
 case 'room':case 'visited':title='Твоя гостиная · '+h[0];art=image(s.house+1,title);if(scene==='visited'){if(s.house===1)art='<div class="sorting-scope">'+imageLakeDock()+'</div>';else art='<div class="sorting-room effect-'+h[10]+'">'+art+'<i aria-hidden="true"></i></div>'}line=h[scene==='room'?8:9];action=scene==='room'?journeyButton(h[7],'sortingRoom()'):go('Достать карту','map');break;
 case 'map':title='Карта в цветах факультета';line='Узнаёшь герб? Теперь он есть и на твоей карте. Остался второй взнос за сегодня. Выбери сумму, которую удобно отложить.';extra=sortingBadge(s.house);action=deposit;break;
 default:title='До завтра, '+name+'!';line=goodbyeSavings(m,6)+' Твой шарф в рюкзаке. Завтра на первом уроке нам понадобится палочка, которую ты выбрал в лавке!';art=image(s.house+1,'Вечер в гостиной');break;
 }
 document.getElementById('journeyShell').innerHTML='<section class="journey-paper lake-scene"><div class="eyebrow">День 6 из 20</div><h2>'+title+'</h2>'+art+pipLine(line)+extra+'</section><div class="journey-actions">'+action+'</div>';
}

