/* ================================
   INSURANCE.JS — РИНОК СТРАХОВОК
   ================================ */

/*
  Потрібні глобальні функції та змінні:
  s, role, currentAccountIndex,
  save(), render(), tx(),
  openModal(), closeModal(), $, fmt()
*/

/* ---------- ДОПОМІЖНІ ---------- */

function insuranceAccess() {
  return role === "participant" || role === "mixed";
}

function insuranceState() {
  if (!s.insurance) {
    s.insurance = {
      one: 0,
      thirty: 0,
      ninety: 0,
      protection: 0,
      autopilot: 0,
      activeOne: false
    };
  }

  return s.insurance;
}

function insurancePrices() {
  // До старту челенджу
  if (!s.mode) {
    return {
      one: 1500,
      thirty: 3000,
      ninety: 5000
    };
  }

  // Під час активного челенджу
  if (s.mode === "challenge" && !s.finished) {
    return {
      one: 2250,
      thirty: 4500,
      ninety: 7500
    };
  }

  return null;
}

/* ---------- ВІДОБРАЖЕННЯ ---------- */

function insuranceView() {
  let i = insuranceState();

  return `
    <div class="stack">

      <div class="balancegrid">
        <div class="balance">
          <small>1-денні страховки</small>
          <strong>${fmt(i.one)}</strong>
        </div>

        <div class="balance goldbg">
          <small>30-денні страховки</small>
          <strong>${fmt(i.thirty)}</strong>
        </div>
      </div>

      <div class="balance">
        <small>90-денні страховки</small>
        <strong>${fmt(i.ninety)}</strong>
      </div>

      <div class="notice">
        <b>Резерв захисту:</b>
        ${fmt(i.protection)}

        <br>

        <b>Автопілот:</b>
        ${fmt(i.autopilot)}
      </div>

    </div>
  `;
}

/* ---------- МАГАЗИН ---------- */

function insuranceMenu() {
  if (!insuranceAccess()) {
    alert("Ринок страховок доступний виконавцю.");
    return;
  }

  let prices = insurancePrices();

  if (!prices) {
    alert("Ринок страховок зараз недоступний.");
    return;
  }

  openModal(`
    <h2>🛡️ Ринок страховок</h2>

    <div class="notice">
      Страховки захищають прогрес челенджу
      відповідно до їхнього типу.
    </div>

    <div class="stack">

      <label>Тип страховки</label>

      <select id="itype">

        <option value="one">
          1 день — ${fmt(prices.one)}
        </option>

        <option value="thirty">
          30 днів — ${fmt(prices.thirty)}
        </option>

        <option value="ninety">
          90 днів — ${fmt(prices.ninety)}
        </option>

      </select>

      <label>Кількість</label>

      <input id="iq"
        type="number"
        min="1"
        max="100"
        step="1"
        value="1">

      <div id="insurancePreview"
        class="notice">
        Оберіть страховку.
      </div>

    </div>

    <div class="mbtn" style="margin-top:16px">
      <button class="ghost"
        onclick="closeModal()">
        Скасувати
      </button>

      <button id="buy">
        Купити
      </button>
    </div>
  `);

  function updatePreview() {
    let t = $("itype").value;
    let q = Number($("iq").value);

    if (!Number.isInteger(q) || q < 1 || q > 100) {
      $("insurancePreview").innerHTML =
        "Вкажіть кількість від 1 до 100.";
      return;
    }

    let cost = prices[t] * q;

    let description = "";

    if (t === "one") {
      description =
        "Один страховий захист за кожну страховку.";
    }

    if (t === "thirty") {
      description =
        "2 одиниці захисту та 1 автопілот за кожну.";
    }

    if (t === "ninety") {
      description =
        "3 одиниці захисту та 1 автопілот за кожну.";
    }

    $("insurancePreview").innerHTML = `
      <b>Вартість:</b> ${fmt(cost)} частинок

      <br>

      ${description}
    `;
  }

  $("itype").onchange = updatePreview;
  $("iq").oninput = updatePreview;

  updatePreview();

  $("buy").onclick = () => {
    let t = $("itype").value;
    let q = Number($("iq").value);

    if (!Number.isInteger(q) || q < 1 || q > 100) {
      alert("Некоректна кількість.");
      return;
    }

    let cost = prices[t] * q;

    if (s.wallet < cost) {
      alert("Недостатньо частинок.");
      return;
    }

    if (!confirm(
      "Купити " + q +
      " страховок за " +
      fmt(cost) + " частинок?"
    )) {
      return;
    }

    let i = insuranceState();

    s.wallet -= cost;

    i[t] += q;

    // Формування резерву
    if (t === "thirty") {
      i.protection += 2 * q;
      i.autopilot += q;
    }

    if (t === "ninety") {
      i.protection += 3 * q;
      i.autopilot += q;
    }

    tx(
      "Купівля страховки (" + t + ")",
      cost,
      "minus"
    );

    closeModal();
    save();
    render();

    alert("Страховку придбано.");
  };
}

/* ---------- ПРОДАЖ ---------- */

function sellInsurance() {
  if (!insuranceAccess()) {
    alert("Продаж доступний лише виконавцю.");
    return;
  }

  let i = insuranceState();

  if (!i.one && !i.thirty && !i.ninety) {
    alert("Немає страховок для продажу.");
    return;
  }

  openModal(`
    <h2>♻️ Продаж страховок</h2>

    <div class="notice">
      Система викуповує страховки
      за 90% від їхньої базової
      вартості під час активного челенджу
      або за 90% від початкової вартості
      до челенджу.
    </div>

    <div class="stack">

      <label>Тип</label>

      <select id="stype">

        <option value="one"
          ${i.one ? "" : "disabled"}>
          1-денна (${i.one})
        </option>

        <option value="thirty"
          ${i.thirty ? "" : "disabled"}>
          30-денна (${i.thirty})
        </option>

        <option value="ninety"
          ${i.ninety ? "" : "disabled"}>
          90-денна (${i.ninety})
        </option>

      </select>

      <label>Кількість</label>

      <input id="sq"
        type="number"
        min="1"
        step="1"
        value="1">

      <div id="sellPreview"
        class="notice">
        Оберіть страховку.
      </div>

    </div>

    <div class="mbtn" style="margin-top:16px">
      <button class="ghost"
        onclick="closeModal()">
        Скасувати
      </button>

      <button id="sell">
        Продати
      </button>
    </div>
  `);

  function updateSellPreview() {
    let t = $("stype").value;
    let q = Number($("sq").value);

    if (!Number.isInteger(q) || q < 1 || q > i[t]) {
      $("sellPreview").innerHTML =
        "Некоректна кількість.";
      return;
    }

    let original = t === "one"
      ? 1500
      : t === "thirty"
        ? 3000
        : 5000;

    let proceeds = Math.round(original * q * 0.9);

    $("sellPreview").innerHTML = `
      <b>Ви отримаєте:</b>
      ${fmt(proceeds)} частинок
      <br>
      <small>Комісія системи: 10%</small>
    `;
  }

  $("stype").onchange = updateSellPreview;
  $("sq").oninput = updateSellPreview;

  updateSellPreview();

  $("sell").onclick = () => {
    let t = $("stype").value;
    let q = Number($("sq").value);

    if (!Number.isInteger(q) || q < 1 || q > i[t]) {
      alert("Некоректна кількість.");
      return;
    }

    // Перевірка на наявність повного
    // резерву, що відповідає пакету.
    if (t === "thirty" &&
        (i.protection < 2 * q ||
         i.autopilot < q)) {
      alert(
        "Неможливо продати пакет: " +
        "частина його захисту вже використана."
      );
      return;
    }

    if (t === "ninety" &&
        (i.protection < 3 * q ||
         i.autopilot < q)) {
      alert(
        "Неможливо продати пакет: " +
        "частина його захисту вже використана."
      );
      return;
    }

    let original = t === "one"
      ? 1500
      : t === "thirty"
        ? 3000
        : 5000;

    let proceeds = Math.round(original * q * 0.9);

    if (!confirm(
      "Продати " + q +
      " страховок за " +
      fmt(proceeds) + " частинок?"
    )) {
      return;
    }

    // Вилучення резерву
    if (t === "thirty") {
      i.protection -= 2 * q;
      i.autopilot -= q;
    }

    if (t === "ninety") {
      i.protection -= 3 * q;
      i.autopilot -= q;
    }

    i[t] -= q;

    s.wallet += proceeds;

    tx(
      "Продаж страховки (" + t + ")",
      proceeds,
      "plus"
    );

    closeModal();
    save();
    render();

    alert("Страховки продано.");
  };
}