
/* =========================================================
   STORAGE.JS — СІМЕЙНИЙ ЛАД
   Local backup + Supabase connection foundation
   ========================================================= */

const KEY = "family_lad_v1";

/* ---------- SUPABASE CONNECTION ---------- */

const SUPABASE_URL =
    "https://dlqmrmylxzrquqwqzxmk.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_NeoLY3nHJB-gpX9pAn6rvQ_jo0151re";

let supabaseClient = null;

if (window.supabase && SUPABASE_KEY) {
    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );
}

function cloudConnected(){
    return !!supabaseClient;
}


/* ---------- INITIAL STRUCTURE ---------- */

function fresh(){
    return {
        id: Date.now().toString(),

        name: "",
        code: "",

        accounts: [],
        currentAccount: null,

        role: "",
        mode: "",
        strategyProposal: null,

        duration: 1,
        target: "",
        dayIndex: 0,
        completedDays: 0,
        dayClosed: false,
        finished: false,

        wallet: 0,
        vault: 0,

        initiative: 0,
        initiativeDays: [],
        initiativeRequests: [],

        goals: [],
        tasks: [],

        rewards: [],

        insurance: {
            protection: 0,
            autopilot: 0,
            balance: 0
        },

        transactions: [],

        settings: {}
    };
}


/* ---------- LOCAL BACKUP ---------- */

let spaces = [];

try {
    const stored = localStorage.getItem(KEY);

    spaces = stored
        ? JSON.parse(stored)
        : [];

    if (!Array.isArray(spaces)) {
        spaces = [];
    }

} catch (e) {
    console.error("Помилка локального сховища:", e);
    spaces = [];
}


/* ---------- GLOBAL STATE ---------- */

let activeSpace = null;
let currentAccountIndex = 0;

let s = fresh();


/* ---------- LOCAL SAVE ---------- */

function save(){

    if(activeSpace && activeSpace.data){
        activeSpace.data = s;
    }

    saveSpaces();
}


/* ---------- SAVE ALL SPACES ---------- */

function saveSpaces(){

    try {
        localStorage.setItem(
            KEY,
            JSON.stringify(spaces)
        );

    } catch(e) {
        console.error(
            "Помилка збереження просторів:",
            e
        );
    }
}


/* ---------- SWITCH SPACE ---------- */

function switchSpace(index){

    if(index < 0 || index >= spaces.length){
        return;
    }

    activeSpace = spaces[index];

    if(activeSpace.data){
        s = activeSpace.data;
    } else {
        s = fresh();
        activeSpace.data = s;
    }

    currentAccountIndex = 0;

    saveSpaces();
}


/* ---------- CREATE LOCAL SPACE ---------- */

function createLocalSpace(){

    const space = {
        code: "",
        role: "",
        accounts: [],
        data: fresh()
    };

    spaces.push(space);

    activeSpace = space;
    s = space.data;

    currentAccountIndex = 0;

    saveSpaces();

    return s;
}


/* ---------- SUPABASE STATUS ---------- */

function storageStatus(){

    return cloudConnected()
        ? "Supabase підключений"
        : "Локальний режим";
}


/* ---------- INITIALIZATION ---------- */

console.info(
    "Сімейний лад Storage:",
    storageStatus()
);
