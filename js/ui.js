
/* ---------- UI: СПІЛЬНІ ФУНКЦІЇ ---------- */

// Пошук елемента за його ID
const $ = id => document.getElementById(id);

// Форматування чисел
const fmt = n => Math.round(n).toLocaleString("uk-UA");

// Екранування HTML для безпечного відображення тексту
function esc(x) {
    return String(x).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}

// Додавання запису до історії транзакцій
function tx(name, amount, type = "neutral") {
    s.transactions.unshift({
        name,
        amount,
        type,
        date: new Date().toLocaleString("uk-UA")
    });
}

// Відкриття модального вікна
function openModal(html) {
    $("modal").innerHTML = html;
    $("modalbg").classList.add("show");
}

// Закриття модального вікна
function closeModal() {
    $("modalbg").classList.remove("show");
}

// Закриття модального вікна при натисканні
// на затемнену область поза самим вікном
$("modalbg").addEventListener("click", e => {
    if (e.target === $("modalbg")) {
        closeModal();
    }
});
