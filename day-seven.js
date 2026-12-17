function atCastleMorning() {
 return atSorting() && state.sortingStory.scene === 'done' && challengeDay() >= 7;
}
function morningState() {
 return state.castleMorning ??= {scene:'room', hint:false};
}
function morningGo(from, to) {
 if (!atCastleMorning() || morningState().scene !== from) return;
 Object.assign(morningState(), {scene:to, hint:false});
 save();
}
function morningAcceptsDeposit() {
 return atCastleMorning() && ['breakfast','after'].includes(morningState().scene);
}
function morningStair(from, landing) {
 if (!atCastleMorning() || morningState().scene !== from) return;
 const correct = {stairs:2, gallery:0};
 if (!(from in correct)) return;
 if (landing === correct[from]) {
   window.pipAudio?.play('bell');
   morningGo(from, from === 'stairs' ? 'gallery' : 'classroom');
 } else {
   morningState().hint = true;
   save();
 }
}
function castleMorningChapter(m) {
 const story = morningState();
 const count = depositCount(m,7), full = m.done.every(Boolean);
 if ((story.scene === 'breakfast' && (count >= 1 || full)) ||
     (story.scene === 'after' && (count >= 2 || full))) {
   story.scene = story.scene === 'breakfast' ? 'clue' : 'return';
   rewardPersist();
 }
 const scene = story.scene, house = state.sortingStory.house;
 const go = (label,to) => journeyButton(label,"morningGo('"+scene+"','"+to+"')");
 const deposit = journeyButton('Выбрать сумму на карте','if(morningAcceptsDeposit())step(4)');
 const picture = (src,alt) => '<img class="lake-art" src="'+src+'" alt="'+alt+'">';
 const stairs = labels => '<div class="morning-stairs">'+labels.map((label,i)=>journeyButton(label,"morningStair('"+scene+"',"+i+")",true)).join('')+'</div>';
 let title, line, art='', buttons='';
 switch(scene) {
 case 'room':
   title='Первое утро в Хогвартсе';
   art=picture('sorting/room-'+(house+1)+'.webp','Гостиная факультета '+sortingHouses[house][0]);
   line='Из спальни ты выходишь в знакомую гостиную. На ручке кресла сохнет твой шарф. Лея в таком же шарфе расправляет расписание на коленях. «Чары, третий этаж. Ты знаешь дорогу?» Пип уверенно кивает.';
   buttons=go('Забрать палочку','hall'); break;
 case 'hall':
   title='Знакомое место за столом';
   art=picture('sorting/leia-table-'+house+'.webp','Лея за вашим факультетским столом');
   line='Вчера ты искал, куда сесть. Сегодня Лея уже подвинула тарелку и оставила место рядом. Пип вылавливает из кувшина ложку: «Кто вообще кладёт ложки в мёд целиком?»';
   buttons=go('Позавтракать с Леей','breakfast'); break;
 case 'breakfast':
   title='Пока остывает чай';
   line='Лея ставит отметку в своей карте. «Попробую откладывать за завтраком. Чай я точно не забуду». Выбери удобную сумму, отложи её в копилку и отметь взнос.';
   buttons=deposit; break;
 case 'clue':
   title='Дорога на чары';
   line='Старшекурсник замечает ваше расписание. «На лестнице ищите даму с соколом. От неё идёт короткая галерея прямо к классу». Пип прячет последний кусочек тоста под крыло и летит показывать дорогу.';
   buttons=go('Выйти к лестницам','stairs'); break;
 case 'stairs':
   title='Куда ведёт лестница?';
   line=story.hint?'Лестница возвращается к площадке. Лея подсказывает: «Помнишь птицу, о которой говорили за завтраком?» Попробуй другой пролёт.':'Стоило вам шагнуть на площадку, как три лестницы повернулись. У каждой свой портрет. Выбери, на какой пролёт перейти.';
   buttons=stairs(['К рыцарю с совой','К даме с веером','К даме с соколом']); break;
 case 'gallery':
   title='Пустая рама';
   line=story.hint?'Художник отрывается от холста: «Сокол? Только что слышал его за аркой». Куда пойдём?':'Вы дошли до нужного портрета, а дама вышла из рамы! Пип заглядывает за холст. В соседней галерее раздаётся крик сокола. Присмотрись к трём проходам.';
   buttons=stairs(['Арка с пером на пороге','Дверь с палитрой','Лестница к колоколу']); break;
 case 'classroom':
   title='Успели до звонка';
   line='За аркой дама кормит сокола в соседней картине. Она указывает на приоткрытую дверь. Вы с Леей садитесь за парту как раз в тот момент, когда профессор Флитвик раскладывает белые перья.';
   buttons=go('Открыть футляр','wand'); break;
 case 'wand': {
   title='Первый взмах';
   const variant=schoolInventory().wand;
   if (journeyArt['wand'+variant]) art=picture(journeyArt['wand'+variant],schoolGoods.wand.variants[variant].name);
   line='Ты достаёшь свою палочку. Флитвик медленно очерчивает дугу. Лея повторяет, и её перо перекатывается по парте. «Твоя очередь», — шепчет она.';
   buttons=go('Повторить взмах','feather'); break;
 }
 case 'feather':
   title='Получилось!';
   line='Краешек пера приподнимается. Между ним и столом видна тонкая полоска света. Пип наклоняет голову набок, чтобы рассмотреть. «Даже не дышу», — шепчет он. Тут звенит колокол.';
   buttons=go('Собраться после урока','after'); break;
 case 'after':
   title='После звонка';
   line='Утренний взнос уже отмечен. Если сегодня удобно, можно отложить ещё. Лея ждёт тебя у двери.';
   buttons=go('Пойти с Леей','return')+deposit; break;
 case 'return':
   title='Дорогу ты уже знаешь';
   line='На развилке Лея тянется за расписанием. Но ты уже заметил знакомую арку. Дама с соколом выглядывает из рамы и заговорщически подмигивает.';
   buttons=go('Сюда, мимо дамы с соколом!','done'); break;
 default:
   title='Первый урок позади';
   line='Вы добрались до гостиной. Лея убирает расписание в карман. Пип наконец достаёт из-под крыла свой тост. На сегодня всё!';
 }
 document.getElementById('journeyShell').innerHTML='<section class="journey-paper lake-scene"><div class="eyebrow">День 7 из 20</div><h2>'+title+'</h2>'+art+pipLine(line)+'</section><div class="journey-actions">'+buttons+'</div>';
}
