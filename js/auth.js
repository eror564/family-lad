
/* =========================================================
   AUTH.JS — СІМЕЙНИЙ ЛАД
   Supabase Auth • Створення • Вступ • Ролі
   ========================================================= */


/* ---------- ROLE CONFIGURATION ---------- */

function authRoleTitle(r) {
    const titles = {
        parent: "Винагорододавець",
        participant: "Виконавець",
        mixed: "Змішане"
    };

    return titles[r] || "Невідома роль";
}

function authRoleValid(r) {
    return ["parent", "participant", "mixed"].includes(r);
}


/* ---------- SUPABASE CHECK ---------- */

function authCheckSupabase() {
    if (!supabaseClient) {
        alert("Немає підключення до Supabase. Перевір storage.js.");
        return false;
    }

    return true;
}


/* ---------- LOGIN PAGE ---------- */

function showLogin() {
    role = null;
    session = false;
    activeSpace = null;
    currentAccountIndex = 0;

    $("headpill").textContent = "Вхід";

    $("appview").innerHTML = `
        <section class="card"
            style="max-width:600px;margin:30px auto">

            <div style="text-align:center;margin-bottom:25px">
                <div class="logo"
                    style="margin:auto;font-size:30px">
                    ✦
                </div>

                <h2 style="font-size:25px;margin:16px 0 8px">
                    Вітаємо у «Сімейному ладі»
                </h2>

                <p class="muted">
                    Оберіть формат сторінки.
                </p>
            </div>

            <div class="stack">

                <button class="secondary"
                    style="width:100%;padding:18px"
                    onclick="authPage('parent')">
                    🎁 Винагорододавець
                </button>

                <button
                    style="width:100%;padding:18px"
                    onclick="authPage('participant')">
                    🎯 Виконавець
                </button>

                <button class="gold"
                    style="width:100%;padding:18px"
                    onclick="authPage('mixed')">
                    🤝 Змішане
                </button>

            </div>
        </section>
    `;
}


/* ---------- AUTH PAGE ---------- */

function authPage(r) {
    if (!authRoleValid(r)) {
        alert("Невідома роль.");
        return;
    }

    $("appview").innerHTML = `
        <section class="card"
            style="max-width:600px;margin:30px auto">

            <h2>${authRoleTitle(r)}</h2>

            <div class="stack">

                <button class="secondary"
                    onclick="authAction('${r}','create')">
                    Створити нову сторінку
                </button>

                <button
                    onclick="authAction('${r}','enter')">
                    Увійти до сторінки
                </button>

                <button class="ghost"
                    onclick="showLogin()">
                    ← Назад
                </button>

            </div>

            <div id="autharea"></div>
        </section>
    `;
}


/* ---------- AUTH FORM ---------- */

function authAction(r, action) {
    if (!authRoleValid(r)) return;

    if (!authCheckSupabase()) return;

    if (!["create", "enter"].includes(action)) return;

    const create = action === "create";

    $("autharea").innerHTML = `
        <div class="stack" style="margin-top:20px">

            <label>Ваш Email</label>

            <input
                id="authEmail"
                type="email"
                autocomplete="email"
                placeholder="name@example.com">

            <label>Особистий пароль</label>

            <input
                id="authPassword"
                type="password"
                autocomplete="${create ? "new-password" : "current-password"}"
                placeholder="Ваш пароль">

            <label>Ваше ім’я</label>

            <input
                id="authName"
                autocomplete="name"
                placeholder="Ім’я профілю">

            ${create ? "" : `
                <label>Код запрошення</label>

                <input
                    id="authInvite"
                    autocomplete="off"
                    placeholder="Код сімейного простору">
            `}

            <button
                id="authSubmitButton"
                onclick="authSubmit('${r}','${action}')">

                ${create ? "Створити акаунт і простір" : "Увійти до простору"}

            </button>

            <p class="muted" style="font-size:13px">
                ${create
                    ? "Буде створено особистий акаунт і сімейний простір."
                    : "Використовуйте Email і пароль свого акаунта та код запрошення."}
            </p>

        </div>
    `;
}


/* ---------- READ FORM ---------- */

function authReadForm(action) {
    const email = $("authEmail")?.value.trim();
    const password = $("authPassword")?.value;
    const name = $("authName")?.value.trim();
    const code = action === "enter"
        ? $("authInvite")?.value.trim()
        : "";

    if (!email || !email.includes("@")) {
        alert("Введіть правильний Email.");
        return null;
    }

    if (!password || password.length < 6) {
        alert("Пароль має містити щонайменше 6 символів.");
        return null;
    }

    if (!name) {
        alert("Введіть ім’я профілю.");
        return null;
    }

    if (name.length > 80) {
        alert("Ім’я занадто довге.");
        return null;
    }

    if (action === "enter" && !code) {
        alert("Введіть код запрошення.");
        return null;
    }

    return {
        email,
        password,
        name,
        code
    };
}


/* ---------- ERROR HANDLING ---------- */

function authErrorMessage(error) {
    const message = String(error?.message || "");

    if (message.includes("Invalid login credentials")) {
        return "Неправильний Email або пароль.";
    }

    if (message.includes("Email not confirmed")) {
        return "Підтвердіть Email через лист, який надіслав Supabase.";
    }

    if (message.includes("User already registered")) {
        return "Цей Email уже зареєстрований. Спробуйте увійти.";
    }

    if (message.includes("Код простору не знайдено")) {
        return "Код сімейного простору не знайдено.";
    }

    return message || "Сталася невідома помилка.";
}


/* ---------- CREATE ACCOUNT ---------- */

async function authCreateAccount(form) {

    let result = await supabaseClient.auth.signUp({
        email: form.email,
        password: form.password
    });

    // Якщо акаунт уже існує або реєстрація
    // не створила сесію — пробуємо звичайний вхід.

    if (result.error || !result.data.session) {

        result = await supabaseClient.auth.signInWithPassword({
            email: form.email,
            password: form.password
        });

    }

    if (result.error) {
        throw result.error;
    }

    if (!result.data.session) {
        throw new Error(
            "Підтвердіть Email у пошті, а потім повторіть створення простору."
        );
    }

    return result.data.user;
}


/* ---------- SIGN IN ---------- */

async function authSignIn(form) {

    const { data, error } =
        await supabaseClient.auth.signInWithPassword({
            email: form.email,
            password: form.password
        });

    if (error) throw error;

    if (!data.session) {
        throw new Error("Не вдалося створити сесію.");
    }

    return data.user;
}


/* ---------- LOCAL SESSION SETUP ---------- */

// Тимчасова локальна структура для сумісності
// зі старими модулями застосунку.
// Це ще не хмарне збереження даних.

function authSetupSpace(spaceId, code, r, name) {

    let space = spaces.find(
        x => String(x.id) === String(spaceId)
    );

    if (!space) {
        space = {
            id: spaceId,
            code: code,
            role: r,
            accounts: [],
            data: fresh()
        };

        spaces.push(space);
    }

    if (!space.data) {
        space.data = fresh();
    }

    space.id = spaceId;
    space.code = code;
    space.role = r;

    if (!Array.isArray(space.accounts)) {
        space.accounts = [];
    }

    if (!Array.isArray(space.data.accountNames)) {
        space.data.accountNames = [];
    }

    if (!Array.isArray(space.data.accountRoles)) {
        space.data.accountRoles = [];
    }

    space.data.inviteCode = code;
    space.data.spaceRole = r;

    activeSpace = space;
    s = space.data;

    currentAccountIndex = 0;
    role = r;
    session = true;

    saveSpaces();

    $("headpill").textContent = code + " · " + name;

    render();
}


/* ---------- CREATE SPACE ---------- */

async function createSpace(r) {

    if (!authRoleValid(r)) return;

    if (!authCheckSupabase()) return;

    const form = authReadForm("create");

    if (!form) return;

    const button = $("authSubmitButton");

    if (button) button.disabled = true;

    try {

        await authCreateAccount(form);

        const { data: spaceId, error } =
            await supabaseClient.rpc("create_family_space", {
                p_display_name: form.name,
                p_role: r
            });

        if (error) throw error;

        const { data: inviteCode, error: codeError } =
            await supabaseClient.rpc("get_family_invite_code", {
                p_space_id: spaceId
            });

        if (codeError) throw codeError;

        alert(
            "Сімейний простір створено!\n\n" +
            "Ваш код запрошення: " + inviteCode
        );

        authSetupSpace(
            spaceId,
            inviteCode,
            r,
            form.name
        );

    } catch (error) {

        console.error("CREATE SPACE:", error);

        alert(authErrorMessage(error));

        if (button) button.disabled = false;
    }
}


/* ---------- JOIN SPACE ---------- */

async function joinSpace(r) {

    if (!authRoleValid(r)) return;

    if (!authCheckSupabase()) return;

    const form = authReadForm("enter");

    if (!form) return;

    const button = $("authSubmitButton");

    if (button) button.disabled = true;

    try {

        await authSignIn(form);

        const { data: spaceId, error } =
            await supabaseClient.rpc("join_family_space", {
                p_invite_code: form.code.trim().toUpperCase(),
                p_display_name: form.name,
                p_role: r
            });

        if (error) throw error;

        authSetupSpace(
            spaceId,
            form.code.trim().toUpperCase(),
            r,
            form.name
        );

    } catch (error) {

        console.error("JOIN SPACE:", error);

        alert(authErrorMessage(error));

        if (button) button.disabled = false;
    }
}


/* ---------- FORM SUBMISSION ---------- */

async function authSubmit(r, action) {

    if (action === "create") {
        await createSpace(r);
        return;
    }

    if (action === "enter") {
        await joinSpace(r);
        return;
    }

    alert("Невідома дія.");
}


/* ---------- COMPATIBILITY HELPERS ---------- */

function parentAuth() {
    createSpace("parent");
}

function mixedCreate() {
    createSpace("mixed");
}

function mixedJoin() {
    joinSpace("mixed");
}

function mixedLogin() {
    joinSpace("mixed");
}


/* ---------- LOGOUT ---------- */

async function authLogout() {

    if (!authCheckSupabase()) return;

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(authErrorMessage(error));
        return;
    }

    role = null;
    session = false;
    activeSpace = null;
    currentAccountIndex = 0;

    s = fresh();

    showLogin();
}


/* ---------- INITIAL APP START ---------- */

async function authInitialize() {

    if (!supabaseClient) {
        showLogin();
        return;
    }

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        // Відновлюємо факт авторизації.
        // Вибір сімейного простору робиться окремо.

        session = false;

        if (data.session) {
            console.info("Supabase: сесію відновлено.");
        }

    } catch (error) {

        console.error("AUTH INITIALIZATION:", error);

    }

    showLogin();
}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        authInitialize
    );

} else {

    authInitialize();

}
