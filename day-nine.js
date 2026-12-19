const owlParcels=[
  {name:'Коробка',clue:'На обёртке фиолетовый круг от донышка чернильницы. Под бечёвкой уцелело «до…».',recipient:'Мира'},
  {name:'Свёрток',clue:'Под льняной тканью шуршит свёрнутый лист. На краю бумаги водяной знак мастерской пергамента.',recipient:'Ника'},
  {name:'Пакет',clue:'Внутри булькают два плоских флакона. На клапане засохла капля чернил, а на квитанции уцелело «…обеда».',recipient:'Лев'}
];
const owlOrders={'Лев':'чернила после обеда','Мира':'чернила до звонка','Ника':'пергамент до звонка'};
function owlGift(){
  const s=Chapters.story(9);
  if(s.scene!=='box'||Chapters.active().day!==9||rewardBusy)return;
  const owned=earnedCards(), cards=moneyTips.filter(t=>!owned.includes(t.id));
  const card=cards.find(t=>t.id==='reserve-first')||cards[0]||moneyTips.find(t=>t.id==='reserve-first');
  s.card=card.id;s.scene='card';
  state.tipCards=[...new Set([...owned,card.id])];
  save();
  animateFrogGift(()=>{document.getElementById('frogReward').close()});
}
function owleryChapter(map){
  const s=Chapters.story(9);
  const gate=GameRules.depositGate(9,s.scene);
  if(gate&&(depositCount(map,9)>=gate.required||map.done.every(Boolean))){s.scene=gate.next;rewardPersist()}
  const scene=s.scene, house=state.sortingStory?.house??0;
  const shell=document.getElementById('journeyShell');
  function move(to){if(s.scene===scene&&Chapters.active().day===9){s.scene=to;save()}}
  let title='',line='',art='',extra='';
  const buttons=[];
  const add=(name,action,disabled=false)=>buttons.push({name,action,disabled});
  const go=(name,to)=>add(name,()=>move(to));
  const deposit=()=>{if(chapterAcceptsDeposit(9))step(4)};
  switch(scene){
    case 'note':
      title='Записка на подоконнике';art='note';line='Доброе утро, '+escapeHTML(state.name||'друг')+'! Белое перо со вчерашнего урока ещё торчит из тетради. А под ним — записка с отпечатком совиной лапы. Развернёшь?';go('Развернуть записку','first');break;
    case 'first':
      title='Две пары рук';art='note';line='«В совятню срочно нужны две пары рук». Внизу приписано: «Крыльев достаточно». Лея уже ищет варежки. Пока она собирается, открой карту и отметь сумму, которую отложишь утром.';add('Сделать первую отметку',deposit);break;
    case 'tower':
      title='Под самой крышей';art='hall-'+house;line='На последней ступеньке что-то хрустит под твоим ботинком. Ты поднимаешь обрывок бирки. Лея придерживает книгу отправлений, а Пип суёт клюв под полку. На столе три посылки. Все без адресов.';go('Сверить бирку с книгой','ledger');break;
    case 'ledger':
      title='Три строчки в книге';art='desk';line='Двое ждут чернила. Двое просят успеть до звонка. Лея прижимает пальцем край страницы: «Если смотреть только на одно слово, можно отправить чернила не туда».';
      extra=owlLedger();go('Осмотреть упаковку','inspect');break;
    case 'inspect':
      title='След под бечёвкой';art='desk';line='Ты поворачиваешь квадратную коробку. На пальце остаётся фиолетовый след. Это отпечаток чернильницы. Ты кладёшь рядом найденное «до…». Теперь можно подписать отправления.';go('Разложить бирки','sort');break;
    case 'sort':
      title='Кому посылка?';art='desk';line='Выбери отправление, рассмотри следы и привяжи бирку. До вызова сов любую бирку можно переставить.';break;
    case 'flight':
      title='Почта отправляется';art='flight';line='Ты затягиваешь последний узел. Сова подставляет лапу, расправляет крылья и уносит коробку Мире. Следом в арку вылетают свёрток Ники и пакет Льва. На столе остались три обрезка бечёвки.';go('Подойти к почтмейстеру','pay');break;
    case 'pay':
      title='Плата за доставку';art='care';line='Почтмейстер отсчитывает на стойку шесть галеонов. «Все три совы вылетели вовремя. За утреннюю смену полагается плата».';
      add('Забрать 6 галеонов',()=>{s.paid=true;move('choice')});break;
    case 'choice':
      title='Сова вернулась';art='care';line='У окна приземляется усталая сова. Можно угостить её лакомством за 4 галеона или принести свежей воды. В твоём кошельке сейчас '+coinText(schoolBalance())+'.';
      add('Купить лакомство · 4 гал.',()=>{if(schoolBalance()>=4){s.care='treat';move('rest')}},schoolBalance()<4);
      add('Налить воды',()=>{s.care='water';move('rest')});break;
    case 'rest':
      title=s.care==='treat'?'Угощение на ладони':'Свежая вода';art='care';line=(s.care==='treat'?'Ты раскрываешь ладонь. Сова берёт лакомство и осторожно касается клювом твоего пальца.':'Ты наполняешь поилку. Сова пьёт и стряхивает с клюва капли.')+' И тут под стойкой раздаётся второй, совсем тихий шлепок.';go('Заглянуть под стойку','frog');break;
    case 'frog':
      title='Беглая лягушка';art='frog';line='Под полкой блестит шоколадная лапка. Вот кто переполошил сов утром! Пип шепчет: «Если прыгнет вправо — там лестница». Ты подставляешь открытую коробку к краю полки.';go('Поймать лягушку в коробку','box');break;
    case 'box':
      title='Подарок почтмейстера';line='Ты возвращаешь беглянку хозяйке. Та прячет её под крышку и протягивает тебе другую, запечатанную коробочку: «А эта — твоя».';
      extra=frogBox('owlGift()');break;
    case 'card':{
      const card=moneyTips.find(t=>t.id===s.card);
      title='На память об утренней почте';line='Ты переворачиваешь карточку. Пип заглядывает через плечо: «Положи её в рюкзак — потом сможем перечитать».';
      prepareCardStyles();extra=pipCardFace(card);go('Убрать карточку в рюкзак','second');break}
    case 'second':
      title='Запись о смене';art='note';line='Лея подвигает к тебе тетрадь. Ты записываешь: заработано 6 галеонов, потрачено '+(s.care==='treat'?'4':'0')+'. В Гринготтсе сейчас '+coinText(schoolBalance())+'. Теперь открой карту своей настоящей копилки для второй отметки дня.';add('Сделать вторую отметку',deposit);break;
    case 'done':
      title='Три совы за окном';art='flight';line=goodbyeSavings(map,9)+' Ты восстановил три адреса, и почта успела до звонка. Со ступеней видно, как сова поворачивает к теплице. Пип прижимает крыло к сумке: «Завтра туда пешком. На сегодня я уже налетался!»';break;
  }
  shell.innerHTML='<section class="journey-paper owl-scene"><div class="eyebrow">'+chapterProgress(9)+'</div><h2>'+title+'</h2>'+(art?'<img class="owl-art" src="owlery/'+art+'.webp" alt="'+title+'">':'')+pipLine(line)+extra+'</section><div class="journey-actions owl-actions"></div>';
  if(scene==='sort')mountOwlSort(shell,s,()=>move('flight'));
  const actions=shell.querySelector('.owl-actions');
  for(const {name,action,disabled} of buttons){const b=document.createElement('button');b.className='primary';b.textContent=name;b.disabled=disabled;b.onclick=action;actions.append(b)}
}
function owlLedger(){
  return '<dl class="owl-ledger">'+Object.entries(owlOrders).map(([name,order])=>'<div><dt>'+name+'</dt><dd>'+order+'</dd></div>').join('')+'</dl>';
}
function mountOwlSort(shell,s,finish){
  const panel=document.createElement('div');panel.className='owl-work';
  shell.querySelector('.owl-scene').append(panel);
  function paint(message=''){
    const selected=s.selected,parcel=owlParcels[selected];
    panel.innerHTML='<div class="owl-parcels" aria-label="Отправления"></div><p class="owl-clue"></p>'+owlLedger()+'<h3>Чью бирку привязать?</h3><div class="owl-tags"></div><p class="owl-hint" role="status"></p><button class="primary owl-send">Позвать почтовых сов</button>';
    panel.querySelector('.owl-clue').textContent=parcel.clue;
    panel.querySelector('.owl-hint').textContent=message;
    function control(parent,name,pressed,action){
      const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-pressed',String(pressed));b.onclick=action;panel.querySelector(parent).append(b);
    }
    owlParcels.forEach((p,i)=>control('.owl-parcels',p.name+' · '+(s.tags[i]||'без бирки'),i===selected,()=>{s.selected=i;rewardPersist();paint()}));
    for(const name of Object.keys(owlOrders)){
      control('.owl-tags',name,s.tags[selected]===name,()=>{
        const other=s.tags.indexOf(name);
        if(other>=0 && other!==selected)s.tags[other]=s.tags[selected];
        s.tags[selected]=name;rewardPersist();paint(parcel.name+' — '+name+'.');
      });
    }
    const send=panel.querySelector('.owl-send');send.disabled=s.tags.some(tag=>!tag);
    send.onclick=()=>{
      const wrong=owlParcels.findIndex((p,i)=>p.recipient!==s.tags[i]);
      if(wrong<0){finish();return}
      s.selected=wrong;rewardPersist();
      paint('Лея придерживает страницу: «'+['Чернила нужны двоим. Кому важно получить их до звонка?','Потрогай край свёртка. Кто ждёт листы пергамента?','Сверь время на клапане с записью в книге.'][wrong]+'»');
    };
  }
  paint();
}
