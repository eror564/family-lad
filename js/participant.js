
/* ---------- PARTICIPANT ---------- */

function renderParticipant(){
 $("appview").innerHTML=`
 <div class="grid"><div class="col">
 <div class="card"><h2>💰 Мої фінанси · ${esc((s.accountNames||[])[currentAccountIndex]||'Виконавець')}</h2>
 <div class="balancegrid">
 <div class="balance"><small>Основний гаманець</small>
 <strong>${fmt(s.wallet)}</strong><div class="muted">частинок</div></div>
 <div class="balance goldbg"><small>Сейф челенджу</small>
 <strong>${fmt(s.vault)}</strong><div class="muted">частинок</div></div>
 </div></div>
 <div class="card"><h2>🎯 Завдання на день</h2>
 <div class="stack">${participantTasks()}</div>
 </div>
 <div class="card"><h2>🏆 Моя стратегія</h2>
 ${challengeView()}
 <div class="actions" style="margin-top:14px">
 
 <button class="secondary" onclick="chooseStrategy()">Стратегія</button>
 <button class="secondary" onclick="finishChallenge()">Завершити</button>
 </div>
 <div class="actions" style="margin-top:10px">
 <button class="gold" onclick="insuranceMenu()">🛡️ Ринок страховок</button>
 <button class="ghost" onclick="sellInsurance()">Продати страховку</button>
 </div></div>
 </div><div class="col">
 <div class="card"><h2>🎁 Банк бажань</h2>
 <button class="secondary" onclick="participantAddReward()">+ Додати бажання</button>
 ${rewardView()}</div>
 <div class="card"><h2>📜 Моя історія</h2>${historyView()}</div>
 <div class="card"><h2>ℹ️ Правила</h2>
 <div class="notice">Подайте завдання на перевірку.
 Після підтвердження та закриття дня система розрахує винагороду.</div>
 </div>
 <!-- TEST-ONLY: Кнопку виходу нижче можна видалити або приховати перед запуском сайту. -->
 <div class="card"><h2>⚙️ Налаштування сторінки</h2>
 <button class="ghost" style="width:100%" onclick="logoutSpace()">Вийти на головну</button>
 <div class="notice" style="margin-top:10px"><b>ТЕСТОВА ФУНКЦІЯ:</b> перед публічним запуском видалити цей блок або приховати кнопку виходу.</div>
 </div></div></div>`;
}

function participantTasks(){
 let own=s.goals.map((g,i)=>({g,i})).filter(x=>x.g.assignedTo===undefined||x.g.assignedTo===currentAccountIndex);
 return own.length?own.map(({g,i})=>
 `<div class="task ${g.status==="approved"?"approved":""}">
 <span>${esc(g.name)}</span>
 ${g.status==="approved"?'<span class="tag">Зараховано</span>':
 g.status==="submitted"?'<span class="tag gold">На перевірці</span>':
 `<button class="secondary" onclick="submitGoal(${i})">Виконано</button>`}
 </div>`).join(""):'<div class="empty">Завдань поки немає.</div>';
}
function submitGoal(i){
 if(s.dayClosed||s.finished){alert("День закритий.");return;}
 s.goals[i].status="submitted";
 tx("Подано на перевірку: "+s.goals[i].name);
 save();render();
}

function challengeView(){
 if(!s.mode)return s.strategyProposal?'<div class="notice">Стратегія очікує погодження винагорододавця.</div>':'<div class="empty">Стратегія не обрана.</div>';
 if(s.finished)return '<div class="tag gold">Дистанцію завершено 🎉</div>';
 if(s.mode==="daily")return '<span class="tag">Денна оплата</span><div>День: '+(s.dayIndex+1)+'</div>';
 return `<div class="stack"><span class="tag gold">${esc(s.target)} · ${s.duration} днів</span>
 <div class="flex"><span>Прогрес</span><b>${s.completedDays}/${s.duration}</b></div>
 <div class="progress goldprog"><div style="width:${Math.min(100,s.completedDays/s.duration*100)}%"></div></div>
 <div class="flex"><span>Множник</span><b>×${multiplier().toFixed(2)}</b></div>
 </div>`;
}

function rewardView(){
 return s.rewards.length?s.rewards.map((r,i)=>
 `<div class="reward"><div class="info"><b>${esc(r.name)}</b>
 <small style="display:block;margin-top:4px">${r.price?fmt(r.price)+" частинок":"Ціну ще не встановлено"}</small>
 ${r.note?`<small>${esc(r.note)}</small>`:""}
 </div>
 ${r.price>0?`<button class="gold" onclick="redeem(${i})">Отримати</button>`:
 '<span class="tag">Очікує ціни</span>'}
 <button class="danger" onclick="removeReward(${i})">×</button></div>`).join("") :
 '<div class="empty">Бажань поки немає.</div>';
}
function historyView(){
 return s.transactions.length?s.transactions.slice(0,50).map(t=>
 `<div class="tx"><div><small>${esc(t.date)}</small><div>${esc(t.name)}</div></div>
 <b class="${t.type==="plus"?"plus":t.type==="minus"?"minus":""}">
 ${t.type==="plus"?"+":t.type==="minus"?"−":""}${fmt(t.amount||0)}</b></div>`).join("") :
 '<div class="empty">Історія порожня.</div>';
}
