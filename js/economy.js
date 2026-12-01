
/* =========================================================
   ECONOMY.JS — СІМЕЙНИЙ ЛАД
   Стратегія • Економіка • Челендж • Ініціатива • Виплати
   ========================================================= */


/* ---------- ECONOMY VALIDATION ---------- */

function economyState(){
 if(!s) return null;

 if(!Array.isArray(s.goals)) s.goals=[];
 if(!Array.isArray(s.initiativeDays)) s.initiativeDays=[];
 if(!Array.isArray(s.initiativeRequests)) s.initiativeRequests=[];
 if(!Number.isFinite(s.initiative)) s.initiative=0;
 if(!Number.isFinite(s.completedDays)) s.completedDays=0;
 if(!Number.isFinite(s.dayIndex)) s.dayIndex=0;
 if(!Number.isFinite(s.vault)) s.vault=0;
 if(!Number.isFinite(s.wallet)) s.wallet=0;

 if(!s.insurance){
  s.insurance={
   one:0,
   protection:0,
   autopilot:0
  };
 }

 return s;
}


/* ---------- STRATEGY MULTIPLIERS ---------- */

// Базовий множник за дистанцію челенджу
function baseMultiplier(){
 if(s.duration===7) return 1.15;
 if(s.duration===30) return 1.30;
 if(s.duration===90) return 1.50;

 return 1;
}

// Додатковий множник за ініціативу
function multiplier(){
 return baseMultiplier()+(s.initiative*0.05);
}

// Формат множника
function multiplierText(value){
 return value.toFixed(2).replace(".",",")+"×";
}


/* ---------- INITIATIVE ---------- */

// Максимальна кількість ініціатив за дистанцію
function initiativeLimit(){
 if(s.duration===7) return 2;
 if(s.duration===30) return 5;
 if(s.duration===90) return 10;

 return 0;
}

// Чи дозволена ініціатива сьогодні
function initiativeAllowed(){
 return (
  s.mode==="challenge" &&
  s.duration>=7 &&
  !s.finished &&
  !s.dayClosed &&
  !s.initiativeDays.includes(s.dayIndex) &&
  s.initiative<initiativeLimit()
 );
}

// Доступний залишок ініціатив
function initiativeRemaining(){
 return Math.max(0,initiativeLimit()-s.initiative);
}


/* ---------- STRATEGY SELECTION ---------- */

function chooseStrategy(){

 economyState();

 // Не дозволяємо змінювати стратегію під час активного циклу
 if(s.mode&&!s.finished){
  alert("Змінити стратегію можна після завершення або до старту.");
  return;
 }

 openModal(`
  <h2>Стратегія</h2>

  <div class="stack">

   <label>Економічна модель</label>

   <select id="mode">
    <option value="daily">
     Денна оплата — 1 день
    </option>

    <option value="challenge">
     Інвестиційний челендж
    </option>
   </select>

   <div id="fields" class="stack hidden">

    <label>Дистанція</label>

    <select id="duration">

     <option value="7">
      7 днів — ×1.15
     </option>

     <option value="30">
      30 днів — ×1.30
     </option>

     <option value="90">
      90 днів — ×1.50
     </option>

    </select>

    <label>Головна ціль</label>

    <input
     id="target"
     placeholder="Назва цілі"
    >

   </div>

  </div>

  <div class="mbtn">

   <button
    class="ghost"
    onclick="closeModal()"
   >
    Скасувати
   </button>

   <button id="start">
    Подати стратегію
   </button>

  </div>
 `);

 $("mode").onchange=()=>{
  $("fields").classList.toggle(
   "hidden",
   $("mode").value!=="challenge"
  );
 };

 $("start").onclick=()=>{

  let m=$("mode").value;

  let d=m==="challenge"
   ?+$("duration").value
   :1;

  let t=m==="challenge"
   ?$("target").value.trim()
   :"";

  if(m==="challenge"&&!t){
   alert("Вкажіть головну ціль.");
   return;
  }

  // Запис пропозиції без автоматичного запуску
  s.strategyProposal={
   mode:m,
   duration:d,
   target:t,
   submittedAt:Date.now()
  };

  tx("Стратегію подано на погодження");

  save();
  closeModal();
  render();

  alert(
   "Стратегію та ціль надіслано винагорододавцю на погодження."
  );
 };
}


/* ---------- INITIATIVE APPROVAL ---------- */

// Підтвердження запиту винагорододавцем
function approveInitiative(i){

 economyState();

 if(!Array.isArray(s.initiativeRequests)){
  s.initiativeRequests=[];
  return;
 }

 let q=s.initiativeRequests[i];

 if(!q){
  alert("Запит не знайдено.");
  return;
 }

 if(
  s.mode!=="challenge" ||
  s.finished ||
  s.dayClosed ||
  q.day!==s.dayIndex ||
  s.initiativeDays.includes(q.day) ||
  s.initiative>=initiativeLimit()
 ){
  alert("Запит недійсний або вже не може бути підтверджений.");

  s.initiativeRequests.splice(i,1);

  save();
  render();
  return;
 }

 // Видаляємо підтверджений запит
 s.initiativeRequests.splice(i,1);

 // Нараховуємо бонус
 s.initiative++;

 // Позначаємо день
 s.initiativeDays.push(q.day);

 tx("Підтверджено турботу");

 save();
 render();
}


/* ---------- INITIATIVE REQUEST ---------- */

// Якщо виконавець подає запит на ініціативу
function requestInitiative(){

 economyState();

 if(!initiativeAllowed()){
  alert("Ініціатива сьогодні недоступна.");
  return;
 }

 if(s.initiativeRequests.some(q=>q.day===s.dayIndex)){
  alert("Запит на сьогодні вже подано.");
  return;
 }

 s.initiativeRequests.push({
  day:s.dayIndex,
  createdAt:Date.now()
 });

 tx("Подано запит на ініціативу");

 save();
 render();

 alert("Запит передано винагорододавцю.");
}


/* ---------- DAILY ECONOMY ---------- */

// Базова денна винагорода
function dailyBaseReward(){
 return 1000;
}

// Зменшення виплати за невиконані цілі
function calculateDailyReward(){

 let pending=s.goals.filter(
  g=>g.status!=="approved"
 ).length;

 return Math.round(
  dailyBaseReward()*Math.pow(0.8,pending)
 );
}

// Перевірка успішності дня
function daySuccess(){

 return s.goals.every(
  g=>g.status==="approved"
 );
}


/* ---------- INSURANCE INTEGRATION ---------- */

// Використання страховки для невдалого дня
function consumeInsurance(){

 if(!s.insurance){
  s.insurance={
   one:0,
   protection:0,
   autopilot:0
  };
 }

 // Порядок використання:
 // 1. Одноденна страховка
 // 2. Звичайний страховий захист
 // 3. Автопілот

 if(s.insurance.one>0){

  s.insurance.one--;

  tx("Використано 1-денну страховку");

  return true;
 }

 if(s.insurance.protection>0){

  s.insurance.protection--;

  tx("Використано страховий захист");

  return true;
 }

 if(s.insurance.autopilot>0){

  s.insurance.autopilot--;

  tx("Активовано страховий автопілот");

  return true;
 }

 return false;
}


/* ---------- DAILY CLOSING ---------- */

// Закриття поточного дня
function closeDay(){

 economyState();

 if(s.dayClosed||s.finished){
  alert("День уже закритий.");
  return;
 }

 if(!s.mode){
  alert("Спочатку необхідно обрати стратегію.");
  return;
 }

 // Ініціатива оцінюється до закриття дня
 if(initiativeAllowed()){

  if(confirm(
   "Чи проявив виконавець турботу або додаткову ініціативу сьогодні?"
  )){

   s.initiative++;

   s.initiativeDays.push(s.dayIndex);

   tx("Підтверджено турботу");
  }
 }

 // Оцінка цілей
 let earn=calculateDailyReward();
 let success=daySuccess();

 let protectedDay=false;

 // Страхування діє лише в інвестиційному челенджі
 if(s.mode==="challenge"&&!success){

  protectedDay=consumeInsurance();
 }

 // Нарахування грошей
 if(s.mode==="challenge"){

  // Гроші накопичуються у сховищі
  s.vault+=earn;

  // Успішний або страховий день
  // зараховується до дистанції
  if(success||protectedDay){
   s.completedDays++;
  }

 }else{

  // Денна оплата
  s.wallet+=earn;
 }

 // Фіксація транзакції
 tx("Денна винагорода",earn,"plus");

 // Закриваємо день
 s.dayClosed=true;

 // Перехід до наступного дня
 s.dayIndex++;

 // Скидаємо щоденні маркери
 s.careMarkedToday=false;

 // Денна модель завершується автоматично
 if(s.mode==="daily"){
  s.finished=true;
 }

 // Завершені цілі очищуються
 s.goals=[];

 save();
 render();

 alert(
  "Нараховано "+fmt(earn)+" частинок."
 );
}


/* ---------- CHALLENGE PROGRESS ---------- */

// Інформація про поточний челендж
function challengeProgress(){

 if(s.mode!=="challenge"){
  return null;
 }

 return {
  duration:s.duration,
  completed:s.completedDays,
  remaining:Math.max(
   0,
   s.duration-s.completedDays
  ),
  vault:s.vault,
  initiative:s.initiative,
  multiplier:multiplier()
 };
}


/* ---------- CHALLENGE FINISH ---------- */

// Фінальна виплата челенджу
function finishChallenge(){

 economyState();

 if(s.mode!=="challenge"||s.finished){
  alert("Немає активного челенджу.");
  return;
 }

 if(!s.dayClosed){
  alert("Спочатку закрийте поточний день.");
  return;
 }

 if(s.completedDays<s.duration){

  alert(
   "Необхідно завершити "+s.duration+
   " зарахованих днів. Зараз: "+
   s.completedDays+"."
  );

  return;
 }

 // Розрахунок фінального множника
 let finalMultiplier=multiplier();

 // Фінальна виплата
 let payout=Math.round(
  s.vault*finalMultiplier
 );

 // Перенесення виплати у гаманець
 s.wallet+=payout;

 tx("Фінальна виплата челенджу",payout,"plus");

 // Очищення сховища
 s.vault=0;

 // Завершення
 s.finished=true;

 save();
 render();

 alert(
  "Челендж завершено!\n"+
  "Множник: "+multiplierText(finalMultiplier)+"\n"+
  "Виплата: "+fmt(payout)+" частинок."
 );
}


/* ---------- ECONOMY SUMMARY ---------- */

// Загальна інформація для UI
function economySummary(){

 economyState();

 return {

  wallet:s.wallet,

  vault:s.vault,

  dailyReward:calculateDailyReward(),

  success:daySuccess(),

  mode:s.mode,

  duration:s.duration,

  completedDays:s.completedDays,

  initiative:s.initiative,

  initiativeLimit:initiativeLimit(),

  multiplier:multiplier(),

  finished:s.finished,

  dayClosed:s.dayClosed

 };
}
