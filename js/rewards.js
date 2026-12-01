/* ============================
   REWARDS.JS — БАНК БАЖАНЬ
   ============================ */

/*
  Залежності від основного ядра:
  s, role, currentAccountIndex,
  save(), render(), tx(),
  openModal(), closeModal(),
  fmt(), esc(), $
*/

/* ---------- ДОПОМІЖНІ ФУНКЦІЇ ---------- */

function rewardOwner(r) {
  // Підтримка старих бажань, які ще не мають власника
  return r.ownerIndex ?? 0;
}

function myRewards() {
  return s.rewards.filter(
    r => rewardOwner(r) === currentAccountIndex
  );
}

function rewardsForPricing() {
  if (role === "mixed") {
    // У змішаній системі встановлюємо ціну
    // на бажання іншого профілю.
    return s.rewards
      .map((r, i) => ({ r, i }))
      .filter(x => rewardOwner(x.r) !== currentAccountIndex);
  }

  if (role === "parent") {
    // Винагорододавець бачить бажання виконавців.
    return s.rewards
      .map((r, i) => ({ r, i }))
      .filter(x =>
        (s.accountRoles || []).includes("participant")
          ? (s.accountRoles[rewardOwner(x.r)] === "participant")
          : true
      );
  }

  return [];
}

/* ---------- ДОДАВАННЯ БАЖАННЯ ---------- */

function participantAddReward() {
  if (role !== "participant" && role !== "mixed") {
    alert("Додавати бажання може лише виконавець.");
    return;
  }

  openModal(`
    <h2>🎁 Нове бажання</h2>

    <div class="stack">
      <label>Назва бажання</label>
      <input id="rn" maxlength="100"
        placeholder="Наприклад, настільна гра">

      <label>Опис / примітка</label>
      <input id="rnote" maxlength="500"
        placeholder="Деталі, модель, ідея чи побажання">
    </div>

    <div class="mbtn" style="margin-top:16px">
      <button class="ghost" onclick="closeModal()">Скасувати</button>
      <button id="rsave">Додати</button>
    </div>
  `);

  $("rsave").onclick = () => {
    let name = $("rn").value.trim();
    let note = $("rnote").value.trim();

    if (!name) {
      alert("Введіть назву бажання.");
      return;
    }

    s.rewards.push({
      id: Date.now() + Math.random(),
      name,
      note,
      price: 0,
      ownerIndex: currentAccountIndex,
      createdAt: new Date().toISOString(),
      status: "waiting_price"
    });

    tx("Додано бажання: " + name);

    closeModal();
    save();
    render();
  };
}

/* ---------- ВІДОБРАЖЕННЯ БАЖАНЬ ---------- */

function rewardView() {
  let rewards = s.rewards
    .map((r, i) => ({ r, i }))
    .filter(x => rewardOwner(x.r) === currentAccountIndex);

  if (!rewards.length) {
    return '<div class="empty">Бажань поки немає.</div>';
  }

  return rewards.map(({ r, i }) => {
    let priced = Number(r.price) > 0;

    return `
      <div class="reward">
        <div class="info">
          <b>${esc(r.name)}</b>

          <small style="display:block;margin-top:5px">
            ${
              priced
                ? fmt(r.price) + " частинок"
                : "Очікує встановлення ціни"
            }
          </small>

          ${
            r.note
              ? `<small style="display:block;margin-top:4px">
                  ${esc(r.note)}
                </small>`
              : ""
          }

          ${
            priced
              ? '<span class="tag gold">Доступне</span>'
              : '<span class="tag">Очікує ціни</span>'
          }
        </div>

        <div class="stack">
          ${
            priced
              ? `<button class="gold"
                    onclick="redeem(${i})">
                    Отримати
                 </button>`
              : ""
          }

          <button class="secondary"
            onclick="editReward(${i})">
            Редагувати
          </button>

          <button class="danger"
            onclick="removeReward(${i})">
            ×
          </button>
        </div>
      </div>
    `;
  }).join("");
}

/* ---------- РЕДАГУВАННЯ БАЖАННЯ ---------- */

function editReward(i) {
  let r = s.rewards[i];

  if (!r || rewardOwner(r) !== currentAccountIndex) {
    alert("Це не ваше бажання.");
    return;
  }

  openModal(`
    <h2>Редагування бажання</h2>

    <div class="stack">
      <label>Назва</label>
      <input id="ren" maxlength="100"
        value="${esc(r.name)}">

      <label>Примітка</label>
      <input id="renote" maxlength="500"
        value="${esc(r.note || "")}">
    </div>

    <div class="mbtn" style="margin-top:16px">
      <button class="ghost" onclick="closeModal()">Скасувати</button>
      <button id="resave">Зберегти</button>
    </div>
  `);

  $("resave").onclick = () => {
    let name = $("ren").value.trim();
    let note = $("renote").value.trim();

    if (!name) {
      alert("Назва не може бути порожньою.");
      return;
    }

    r.name = name;
    r.note = note;

    tx("Відредаговано бажання: " + name);

    closeModal();
    save();
    render();
  };
}

/* ---------- ВИДАЛЕННЯ БАЖАННЯ ---------- */

function removeReward(i) {
  let r = s.rewards[i];

  if (!r || rewardOwner(r) !== currentAccountIndex) {
    alert("Ви можете видаляти лише власні бажання.");
    return;
  }

  if (!confirm("Видалити бажання «" + r.name + "»?")) {
    return;
  }

  tx("Видалено бажання: " + r.name);

  s.rewards.splice(i, 1);

  save();
  render();
}

/* ---------- ВСТАНОВЛЕННЯ ЦІНИ ---------- */

function parentRewardPrices() {
  let visible = rewardsForPricing();

  if (!visible.length) {
    return '<div class="empty">Немає бажань для встановлення ціни.</div>';
  }

  return visible.map(({ r, i }) => `
    <div class="reward">
      <div class="info">
        <b>${esc(r.name)}</b>

        <small style="display:block;margin-top:5px">
          ${r.price
            ? fmt(r.price) + " частинок"
            : "Ціну не встановлено"}
        </small>

        ${
          r.note
            ? `<small>${esc(r.note)}</small>`
            : ""
        }
      </div>

      <div class="stack" style="min-width:120px">
        <input type="number"
          min="1"
          step="1"
          id="price${i}"
          placeholder="Ціна"
          value="${r.price || ""}">

        <button onclick="setRewardPrice(${i})">
          ${r.price ? "Змінити" : "Встановити"}
        </button>
      </div>
    </div>
  `).join("");
}

/* ---------- ЗБЕРЕЖЕННЯ ЦІНИ ---------- */

function setRewardPrice(i) {
  let r = s.rewards[i];

  if (!r) return;

  // Перевірка права встановлювати ціну
  let allowed = rewardsForPricing().some(x => x.i === i);

  if (!allowed) {
    alert("Ви не можете встановлювати ціну на це бажання.");
    return;
  }

  let input = $("price" + i);
  if (!input) return;

  let p = Number(input.value);

  if (!Number.isSafeInteger(p) || p <= 0) {
    alert("Ціна має бути додатним цілим числом.");
    return;
  }

  r.price = p;
  r.status = "available";

  tx("Встановлено ціну: " + r.name);

  save();
  render();
}

/* ---------- ОТРИМАННЯ БАЖАННЯ ---------- */

function redeem(i) {
  let r = s.rewards[i];

  if (!r) {
    alert("Бажання не знайдено.");
    return;
  }

  // Купувати можна лише власні бажання
  if (rewardOwner(r) !== currentAccountIndex) {
    alert("Це бажання належить іншому профілю.");
    return;
  }

  if (!Number.isSafeInteger(Number(r.price)) || r.price <= 0) {
    alert("На бажання ще не встановлено ціну.");
    return;
  }

  if (s.wallet < r.price) {
    alert("Недостатньо частинок.");
    return;
  }

  if (!confirm(
    "Отримати «" + r.name + "» за " +
    fmt(r.price) + " частинок?"
  )) {
    return;
  }

  let price = r.price;
  let name = r.name;

  s.wallet -= price;

  tx("Отримано бажання: " + name, price, "minus");

  s.rewards.splice(i, 1);

  save();
  render();

  alert("Бажання оформлено!");
}