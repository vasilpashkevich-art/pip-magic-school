function atLake(){return !!state.lakeTest||(!state.trolleyTest&&!state.stationTest&&!state.chapterTwoPreview&&state.trolleyStory?.scene==='done'&&challengeDay()>=5)}
function lakeState(){return state.lakeTest||(state.lakeStory??={scene:'station'})}
function lakeAcceptsDeposit(){return atLake()&&!!GameRules.depositGate(5,lakeState().scene)}
const sortingHouses=[["Гриффиндор","Тайный ход","Разведаю тайный ход","Тебя манит неизвестность. За столом гриффиндорцев ты быстро найдёшь компанию.","#802439","#e7ad45","Лев","Подложить полено","В камине осели угли. Положи сухое полено между ними.","Огонь разгорелся. Пип задремал в кресле, а на стене качается тень его хохолка.","hearth"],["Когтевран","Загадка","Разгадаю старинную загадку","Ты хочешь докопаться до ответа. В Когтевране любят такие вопросы.","#204367","#c69252","Орёл","Навести телескоп","У окна стоит телескоп. Поверни его к озеру — узнаешь огни внизу?","В круглом стекле видна вчерашняя пристань. Одинокий фонарь всё ещё горит.","tower"],["Пуффендуй","Друг","Помогу другу освоиться","Ты сразу замечаешь того, кому нужна поддержка. В Пуффендуе это ценят.","#b78627","#292721","Барсук","Налить чай","На столе стоит чайник с мятой. Осталась одна пустая чашка.","От чашки поднимается пар. Девочка за столом подвигает тебе стул: «Мы оставили место!»","tea"],["Слизерин","Команда","Соберу команду для школьного кубка","Ты видишь цель и уже думаешь, кого позвать с собой. Пожалуй, тебе к слизеринцам.","#1d5848","#b9c9c7","Змея","Поднести фонарь","За тёмным стеклом колышется вода. Поднеси фонарь к окну.","За стеклом медленно проплывает огромная рыба. Пип молча отступает на шаг.","underwater"]];
function atSorting(){return !state.chapterTwoPreview&&!state.stationTest&&!state.trolleyTest&&!state.lakeTest&&state.lakeStory?.scene==='done'&&challengeDay()>=6}
function sortingState(){return state.sortingStory??={scene:'welcome',turns:[1,3,2,1]}}
function sortingAcceptsDeposit(){return atSorting()&&!!GameRules.depositGate(6,sortingState().scene)}
function sortingBadge(i,small=false){const kind=small?'icon':'shield';return '<img src="sorting/'+kind+'-'+i+'.webp" alt="Герб факультета '+sortingHouses[i][0]+'" style="display:block;width:'+(small?'26px':'min(52%, 160px)')+';height:auto;max-height:'+(small?'30px':'180px')+';object-fit:contain;margin:'+(small?'0':'12px auto')+'">';}
function sortingRibbon(){const el=document.getElementById('houseRibbon'),i=state.sortingStory?.house;if(!el)return;el.hidden=!sortingHouses[i];if(!el.hidden){el.innerHTML=sortingBadge(i,true)+' '+sortingHouses[i][0];el.style.backgroundColor=sortingHouses[i][4]}}
function sortingScarf(i){return '<img class="sorting-scarf" src="sorting/scarf-'+i+'.webp" alt="Полосатый шарф. Герб факультета — '+sortingHouses[i][6].toLowerCase()+'">'}
function inspectSortingScarf(){const s=state.sortingStory;if(s?.scarf)showMenuSheet('<h2>'+sortingHouses[s.house][0]+'</h2>'+sortingScarf(s.house))}

const sceneFiles = new Map();
function loadSceneFile(path, css = false) {
  if (sceneFiles.has(path)) return sceneFiles.get(path);
  const el = document.createElement(css ? 'link' : 'script');
  if (css) { el.rel = 'stylesheet'; el.href = path; }
  else el.src = path;
  const promise = new Promise((resolve, reject) => {
    el.onload = resolve;
    el.onerror = () => { el.remove(); sceneFiles.delete(path); reject(Error(path)); };
  });
  sceneFiles.set(path, promise);
  document.head.append(el);
  return promise;
}
function prepareCardStyles() {
  loadSceneFile('card-faces.css', true).catch(() => {});
}
const chapterResources = {
  5: ['day-five.js?v=lazy1', 'day-five.css'],
  6: ['day-six.js?v=lazy1', 'sorting.css']
};
const pendingChapters = new Map();
function loadChapter(day) {
  if (!pendingChapters.has(day)) {
    const [js, css] = chapterResources[day];
    const promise = Promise.all([loadSceneFile(js), loadSceneFile(css, true)])
      .catch(error => { pendingChapters.delete(day); throw error; });
    pendingChapters.set(day, promise);
  }
  return pendingChapters.get(day);
}
const readyChapters = new Set();
function renderLateChapter(day, map) {
  if (readyChapters.has(day)) {
    if (day === 5) lakeChapter(map); else sortingChapter(map);
    return;
  }
  const shell = document.getElementById('journeyShell');
  const message = document.createElement('p');
  message.textContent = 'Загружаем главу…';
  shell.replaceChildren(message);
  loadChapter(day).then(() => {
    readyChapters.add(day);
    if (message.isConnected && state.stage === 5) renderJourney();
  }).catch(() => {
    if (!message.isConnected) return;
    message.textContent = 'Не удалось загрузить главу. ';
    const retry = document.createElement('button');
    retry.textContent = 'Попробовать снова';
    retry.onclick = renderJourney;
    message.append(retry);
  });
}
function openLakeDrawing() {
  loadChapter(5).then(() => lakeDrawing()).catch(() =>
    showMenuSheet('<p>Не удалось загрузить рисунок.</p><button onclick="openLakeDrawing()">Повторить</button>'));
}

