
/* =========================================================
   MIXED.JS — СІМЕЙНИЙ ЛАД
   Змішаний кабінет
   Функції виконавця + винагорододавця
   ========================================================= */


/* ---------- MIXED ECONOMY PANEL ---------- */

function mixedEconomyPanel(){

 if(!s||s.mode!=="challenge"){
  return `
   <div class="notice">
    Денна модель або стратегія ще не запущена.
   </div>
  `;
 }

 let p=economySummary();

 return `
  <div class="stack">

   <div class="balancegrid">

    <div class="balance">
     <small>Зараховані дні</small>
     <strong>${p.completedDays}/${p.duration}</strong>
    </div>

    <div class="balance goldbg">
     <small>Множник</small>
     <strong>${multiplierText(p.multiplier)}</strong>
    </div>

   </div>

   <div class="notice">

    <b>Сховище:</b>
    ${fmt(p.vault)}

    <br>

    <b>Ініціатива:</b>
    ${p.initiative}/${p.initiativeLimit}

   </div>

  </div>
 `;
}


/* ---------- INITIATIVE PANEL ---------- */

function mixedInitiativePanel(){

 if(s.mode!=="challenge"||s.finished){
  return "";
 }

 let remaining=initiativeRemaining();

 let alreadyRequested=
  s.initiativeRequests.some(q=>q.day===s.dayIndex);

 if(!initiativeAllowed()){

  return `
   <div class="notice" style="margin-top:10px">
    Ініціатива сьогодні недоступна.
    ${remaining>0
     ? "Залишок бонусів: "+remaining
     : "Ліміт ініціатив вичерпано."}
   </div>
  `;
 }

 if(alreadyRequested){

  return `
   <div class="notice" style="margin-top:10px">
    Запит на ініціативу вже подано.
    Очікується підтвердження.
   </div>
  `;
 }

 return `
  <div class="notice" style="margin-top:10px">

   <b>Додаткова ініціатива</b>

   <br>

   Залишок: ${remaining}

   <br>

   Підтверджена ініціатива
   збільшує фінальний множник.

  </div>

  <button class="gold"
   style="width:100%;margin-top:10px"
   onclick="requestInitiative()">

   Подати запит на ініціативу

  </button>
 `;
}


/* ---------- MIXED ROLE ---------- */

function renderMixed(){

 $("appview").innerHTML=`

 <div class="notice" style="margin-bottom:18px">

  <b>Змішана роль:</b>

  цей профіль одночасно виконує завдання
  та створює завдання для іншого профілю.

  <br>

  Завдання не можуть бути створені
  для самого себе.

 </div>


 <div class="grid">

  <!-- =====================================
       ВИКОНАВЕЦЬ
       ===================================== -->

  <div class="col">

   <div class="card">

    <h2>👤 Функції виконавця</h2>


    <!-- БАЛАНС -->

    <div class="balancegrid">

     <div class="balance">

      <small>Гаманець</small>

      <strong>
       ${fmt(s.wallet)}
      </strong>

     </div>

     <div class="balance goldbg">

      <small>Сейф</small>

      <strong>
       ${fmt(s.vault)}
      </strong>

     </div>

    </div>


    <!-- ЗАВДАННЯ -->

    <h2 style="margin-top:18px">

     🎯 Завдання

    </h2>

    <div class="stack">

     ${participantTasks()}

    </div>


    <!-- СТРАТЕГІЯ -->

    <h2 style="margin-top:18px">

     🏆 Стратегія

    </h2>

    ${challengeView()}


    <!-- ЕКОНОМІЧНИЙ ПРОГРЕС -->

    ${mixedEconomyPanel()}


    <!-- ІНІЦІАТИВА -->

    ${mixedInitiativePanel()}


    <!-- КЕРУВАННЯ СТРАТЕГІЄЮ -->

    <div class="actions"
     style="margin-top:12px">

     <button class="secondary"
      onclick="chooseStrategy()">

      Стратегія

     </button>

     <button class="secondary"
      onclick="finishChallenge()">

      Завершити

     </button>

    </div>


    <!-- СТРАХУВАННЯ -->

    <div class="actions"
     style="margin-top:10px">

     <button class="gold"
      onclick="insuranceMenu()">

      Страховки

     </button>

     <button class="ghost"
      onclick="sellInsurance()">

      Продати

     </button>

    </div>


    <!-- СТРАХОВИЙ СТАН -->

    ${typeof insuranceView==="function"
      ?insuranceView()
      :""
    }

   </div>


   <!-- БАНК БАЖАНЬ -->

   <div class="card">

    <h2>🎁 Банк бажань</h2>

    <button class="secondary"
     onclick="participantAddReward()">

     + Додати бажання

    </button>

    ${rewardView()}

   </div>

  </div>


  <!-- =====================================
       ВИНАГОРОДАВЕЦЬ
       ===================================== -->

  <div class="col">


   <!-- СТВОРЕННЯ ЗАВДАНЬ -->

   <div class="card">

    <h2>📝 Функції винагорододавця</h2>

    <div class="row">

     <input
      id="newtask"
      placeholder="Створити завдання">

     <button
      onclick="parentAddTask()">

      +

     </button>

    </div>

    <div class="stack"
     style="margin-top:14px">

     ${parentTasks()}

    </div>

   </div>


   <!-- ПЕРЕВІРКА ЗАВДАНЬ -->

   <div class="card">

    <h2>🔐 Перевірка</h2>

    ${pendingTasks()}

   </div>


   <!-- СТРАТЕГІЯ -->

   <div class="card">

    <h2>🏆 Погодження стратегії</h2>

    ${strategyApprovalView()}

   </div>


   <!-- ЗАКРИТТЯ ДНЯ -->

   <div class="card">

    <h2>🌟 Закриття дня</h2>

    <div class="notice">

     Перевірте виконання завдань
     та підтвердіть завершення дня.

    </div>

    <button
     style="width:100%;margin-top:12px"
     onclick="closeDay()">

     Закрити день

    </button>

   </div>


   <!-- ВСТАНОВЛЕННЯ ЦІН -->

   <div class="card">

    <h2>💰 Встановлення цін</h2>

    ${parentRewardPrices()}

   </div>


   <!-- ІСТОРІЯ -->

   <div class="card">

    <h2>📜 Історія</h2>

    ${historyView()}

   </div>


   <!-- НАЛАШТУВАННЯ -->

   <div class="card">

    <h2>⚙️ Налаштування сторінки</h2>


    <button class="ghost"
     style="width:100%"
     onclick="changePin()">

     Змінити пароль

    </button>


    <button class="ghost"
     style="width:100%;margin-top:10px"
     onclick="logoutSpace()">

     Вийти на головну

    </button>


    <button class="secondary"
     style="width:100%;margin-top:10px"
     onclick="showInvite()">

     Код запрошення

    </button>


    <button class="danger"
     style="width:100%;margin-top:10px"
     onclick="resetApp()">

     Скинути

    </button>

   </div>


  </div>

 </div>

 `;
}
