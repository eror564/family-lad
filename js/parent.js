
/* ---------- REWARD GIVER ---------- */

function renderParent(){
 $("appview").innerHTML=`
 <div class="grid"><div class="col">

 <div class="card">
 <h2>📋 Керування завданнями · ${esc((s.accountNames||[])[currentAccountIndex]||'Винагорододавець')}</h2>

 <div class="row">
 <input id="newtask" placeholder="Додати завдання">
 <button onclick="parentAddTask()">+</button>
 </div>

 <label style="display:block;margin-top:8px">Для виконавця</label>

 <select id="tasktarget" style="width:100%;margin-bottom:8px">
 ${(s.accountNames||[]).map((nm,i)=>(s.accountRoles||[])[i]==='participant'
 ?`<option value="${i}">${esc(nm)}</option>`
 :'').join('')||'<option value="0">Виконавець 1</option>'}
 </select>

 <div class="stack" style="margin-top:14px">${parentTasks()}</div>

 <div class="notice" style="margin-top:14px">До 5 завдань на день.</div>
 </div>

 <div class="card">
 <h2>🔐 Перевірка виконання</h2>
 ${pendingTasks()}
 </div>

 <div class="card">
 <h2>🏆 Погодження стратегії</h2>
 ${strategyApprovalView()}
 </div>

 <div class="card">
 <h2>🌟 Закриття дня</h2>

 <div class="flex">
 <span>Виконано</span>
 <b>${s.goals.filter(g=>g.status==="approved").length}/${s.goals.length}</b>
 </div>

 <div class="notice" style="margin:12px 0">
 Не підтверджені завдання вважаються невиконаними.
 </div>

 <button style="width:100%" onclick="closeDay()">
 Підтвердити та закрити день
 </button>
 </div>

 </div><div class="col">

 <div class="card">
 <h2>🎁 Банк бажань · встановлення цін</h2>
 ${parentRewardPrices()}
 </div>

 <div class="card">
 <h2>📜 Історія системи</h2>
 <div class="history">${historyView()}</div>
 </div>

 <div class="card">
 <h2>⚙️ Налаштування сторінки</h2>

 <button class="ghost" style="width:100%" onclick="changePin()">
 Змінити пароль
 </button>

 <button class="ghost" style="width:100%;margin-top:10px" onclick="logoutSpace()">
 Вийти на головну
 </button>

 <button class="secondary" style="width:100%;margin-top:10px" onclick="showInvite()">
 Код запрошення
 </button>

 <button class="danger" style="width:100%;margin-top:10px" onclick="resetApp()">
 Скинути дані
 </button>
 </div>

 </div></div>`;
}

// Відображення завдань
function parentTasks(){
 let visible=s.goals.filter(g=>
  g.assignedTo===undefined||g.assignedTo===currentAccountIndex
 );

 return visible.length
 ?visible.map((g,i)=>
 `<div class="task">
 <span>${esc(g.name)}
 <small style="display:block">
 ${g.status==="approved"?"Підтверджено":
   g.status==="submitted"?"Подано учасником":
   "Очікує виконання"}
 </small>
 </span>

 <button class="danger" onclick="removeTask(${s.goals.indexOf(g)})">×</button>
 </div>`).join("")
 :'<div class="empty">Список порожній.</div>';
}

// Завдання, які чекають підтвердження
function pendingTasks(){
 let a=s.goals.map((g,i)=>
  g.status==="submitted"&&
  (g.assignedTo===undefined||g.assignedTo===currentAccountIndex)
  ?`<div class="task">
   <span>${esc(g.name)}</span>
   <button onclick="approveGoal(${i})">Підтвердити</button>
  </div>`
  :""
 ).filter(Boolean);

 return a.length
 ?a.join("")
 :'<div class="empty">Немає поданих завдань.</div>';
}

// Відображення запиту на погодження стратегії
function strategyApprovalView(){
 if(!s.strategyProposal)
  return '<div class="empty">Немає стратегії на погодження.</div>';

 let p=s.strategyProposal;

 return `
 <div class="notice">
 ${p.mode==='daily'
  ?'Денна оплата'
  :'Челендж: '+esc(p.target)+' · '+p.duration+' днів'}
 </div>

 <div class="actions">
 <button onclick="approveStrategy()">Погодити</button>
 <button class="danger" onclick="rejectStrategy()">Відхилити</button>
 </div>`;
}

// Погодження стратегії
function approveStrategy(){
 if(!s.strategyProposal)return;

 let p=s.strategyProposal;

 s.mode=p.mode;
 s.duration=p.duration;
 s.target=p.target;

 s.dayIndex=0;
 s.completedDays=0;
 s.initiative=0;
 s.initiativeDays=[];
 s.dayClosed=false;
 s.finished=false;
 s.vault=0;

 s.strategyProposal=null;

 tx('Стратегію погоджено');
 save();
 render();
}

// Відхилення стратегії
function rejectStrategy(){
 s.strategyProposal=null;

 tx('Стратегію відхилено');
 save();
 render();
}

/* ---------- TASK MANAGEMENT ---------- */

// Створення завдання
function parentAddTask(){
 let n=$("newtask").value.trim();

 if(!n)return;

 if(role==='mixed'&&activeSpace.accounts.length<2){
  alert('Для змішаної ролі потрібно створити парний профіль із окремим паролем.');
  return;
 }

 if(s.goals.length>=5){
  alert("Максимум 5 завдань.");
  return;
 }

 s.goals.push({
  name:n,
  status:"pending",
  assignedTo:role==='mixed'
   ?1-currentAccountIndex
   :(role==='parent'
    ?+($("tasktarget")?.value||0)
    :currentAccountIndex)
 });

 tx("Створено завдання: "+n);

 save();
 render();
}

// Видалення завдання
function removeTask(i){
 if(!confirm("Видалити завдання?"))return;

 s.goals.splice(i,1);

 save();
 render();
}

// Підтвердження виконання завдання
function approveGoal(i){
 if(!s.goals[i])return;

 s.goals[i].status="approved";

 tx("Підтверджено: "+s.goals[i].name);

 save();
 render();
}
