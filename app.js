import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get,
  update,
  onValue,
  remove
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// ==========================================
// 1. KONFIGURASI FIREBASE
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyC063V9ERdsKy3-OE3AbQbIYAY_JNs_dRs",
  authDomain: "werewolf-tongkrongan.firebaseapp.com",
  databaseURL: "https://werewolf-tongkrongan-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "werewolf-tongkrongan",
  storageBucket: "werewolf-tongkrongan.firebasestorage.app",
  messagingSenderId: "240686389066",
  appId: "1:240686389066:web:a72f68e9fe1dcd026553b3"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ==========================================
// 2. DAFTAR 31 ROLE LENGKAP (FINAL PRE-DEPLOY)
// ==========================================
const ROLES = {
  // --- TIM WEREWOLF (5) ---
  werewolf: {
    id: "werewolf",
    name: "Werewolf",
    team: "werewolf",
    teamLabel: "Tim Werewolf",
    isKillingWolf: true,
    desc: "Setiap malam, para Werewolf bersama-sama memilih 1 warga untuk dimakan (bisa abstain). Siang hari berpura-puralah menjadi warga biasa."
  },
  alpha_werewolf: {
    id: "alpha_werewolf",
    name: "Alpha Werewolf",
    team: "werewolf",
    teamLabel: "Tim Werewolf",
    isKillingWolf: true,
    desc: "Pemimpin serigala. Ikut memilih mangsa tiap malam, namun sulit terdeteksi — jika diterawang Seer, ia terlihat sebagai Warga Biasa."
  },
  wolf_seer: {
    id: "wolf_seer",
    name: "Wolf Seer (Peramal Serigala)",
    team: "werewolf",
    teamLabel: "Tim Werewolf",
    isKillingWolf: false,
    desc: "Setiap malam bisa memeriksa 1 pemain untuk mengetahui apakah ia Seer atau bukan (bisa abstain). Tidak ikut membunuh di malam hari."
  },
  minion: {
    id: "minion",
    name: "Minion (Kaki Tangan)",
    team: "werewolf",
    teamLabel: "Tim Werewolf",
    isKillingWolf: false,
    desc: "Berpihak pada Werewolf dan tahu siapa saja Werewolf-nya, tetapi tidak dikenali mereka dan tidak ikut membunuh. Tugasnya menyesatkan warga."
  },
  traitor: {
    id: "traitor",
    name: "Traitor (Pengkhianat)",
    team: "warga",
    teamLabel: "Tim Warga → Werewolf",
    isKillingWolf: false,
    desc: "Awalnya berada di pihak Warga Biasa. Namun jika seluruh Werewolf telah mati, ia akan bangkit menjadi Werewolf baru!"
  },

  // --- TIM SENDIRI / SOLO (2) ---
  psychopath: {
    id: "psychopath",
    name: "Psychopath",
    team: "solo",
    teamLabel: "Tim Sendiri (Solo)",
    isKillingWolf: false,
    desc: "Membunuh 1 pemain setiap malam (bisa menembus pasif Sentinel). Bertahanlah sampai akhir untuk menang sendiri!"
  },
  demon: {
    id: "demon",
    name: "Demon",
    team: "solo",
    teamLabel: "Tim Sendiri (Solo)",
    isKillingWolf: false,
    desc: "Membunuh pada malam genap (Malam 2, 4, 6, ...). Jika berhasil membunuh Sentinel atau King (atau keduanya jika sama-sama ada di room), ia mati dan langsung menang!"
  },

  // --- TIM WARGA: PERAN SPESIAL (23) ---
  seer: {
    id: "seer",
    name: "Seer (Peramal)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Setiap malam bisa menerawang 1 pemain untuk mengetahui apakah ia Werewolf atau Warga Biasa (bisa abstain)."
  },
  apprentice_seer: {
    id: "apprentice_seer",
    name: "Apprentice Seer (Murid Peramal)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Cadangan Seer. Selama Seer masih hidup ia tidur seperti warga biasa; jika Seer mati, ia langsung mewarisi kekuatan menerawang."
  },
  guardian: {
    id: "guardian",
    name: "Guardian (Pelindung)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Setiap malam melindungi 1 pemain dari serangan Werewolf (tidak boleh melindungi orang yang sama 2 malam berturut-turut, bisa abstain)."
  },
  witch: {
    id: "witch",
    name: "Witch (Penyihir)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Punya 2 ramuan sekali pakai: 1 Ramuan Hidup untuk menyelamatkan korban malam itu, dan 1 Ramuan Racun untuk membunuh 1 pemain."
  },
  sentinel: {
    id: "sentinel",
    name: "Sentinel (Penjaga Benteng)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Kebal dari serangan Werewolf secara pasif (kecuali Psychopath atau Demon). Juga punya skill aktif 1x pakai untuk melindungi seluruh warga desa dalam 1 malam."
  },
  hunter: {
    id: "hunter",
    name: "Hunter (Pemburu)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Jika mati (dibunuh di malam hari atau divoting siang hari), ia langsung bisa menembak 1 pemain hidup untuk ikut mati."
  },
  lovers: {
    id: "lovers",
    name: "Lovers (Kekasih)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Wajib memilih 1 pemain lain di awal Malam ke-1 untuk menjadi pasangannya sendiri (tidak bisa abstain). Jika salah satu mati kapan saja, pasangannya ikut mati."
  },
  orphan: {
    id: "orphan",
    name: "Orphan (Anak Yatim)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Wajib memilih 1 pemain di awal Malam ke-1 sebagai orang tua. Jika orang tua tersebut mati dibunuh (bukan divoting), ia berubah menjadi Psychopath!"
  },
  mayor: {
    id: "mayor",
    name: "Mayor (Kepala Desa)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Pemimpin desa yang disegani. Suaranya otomatis bernilai 2 setiap kali voting siang hari (tanpa batasan)."
  },
  king: {
    id: "king",
    name: "King (Raja)",
    team: "warga",
    teamLabel: "Tim Warga (Maks 1)",
    maxCount: 1,
    isKillingWolf: false,
    desc: "Sekali seumur hidup saat voting siang hari, ia bisa memakai Titah Raja untuk memblokir seluruh voting lain dan langsung mengeksekusi pilihannya. Maksimal 1 Raja per room."
  },
  spellcaster: {
    id: "spellcaster",
    name: "Spellcaster (Penyihir Bisu)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Setiap malam bisa membisukan 1 warga (atau abstain). Keesokan harinya warga tersebut dilarang berbicara dan tidak bisa ikut voting."
  },
  tough_guy: {
    id: "tough_guy",
    name: "Tough Guy (Pria Tangguh)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Memiliki 2 nyawa terhadap serangan malam dan akan mendapat notifikasi jika ia diserang."
  },
  bomber: {
    id: "bomber",
    name: "Bomber (Pembom)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Ketika ia dibunuh di malam hari, pembunuhnya ikut meledak mati (jika dibunuh Werewolf, 1 Werewolf secara acak ikut mati)."
  },
  cursed: {
    id: "cursed",
    name: "Cursed (Terkutuk)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Ketika ia dibunuh di malam hari, pembunuhnya dikutuk tidak dapat melakukan aksi pada malam berikutnya (jika dibunuh Werewolf, 1 Werewolf secara acak terkena kutukan)."
  },
  naughty_woman: {
    id: "naughty_woman",
    name: "Naughty Woman",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Setiap malam bisa mendatangi rumah 1 warga. Ia selamat jika rumahnya sendiri diserang saat sedang pergi, tetapi mati jika bertamu ke rumah Werewolf atau rumah yang diserang Werewolf."
  },
  ghost: {
    id: "ghost",
    name: "Ghost (Hantu)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Sekali seumur hidup bisa menculik 1 warga di malam hari. Pagi harinya muncul berita kematian palsu tentang warga itu, lalu keesokan paginya ia hidup lagi."
  },
  thief: {
    id: "thief",
    name: "Thief (Pencuri)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Pada awal Malam ke-1 dapat menukar kartu pemain lain dengan dirinya. Yang ditukar menjadi Villager biasa, dan Thief berpindah kubu mengikuti peran barunya."
  },
  prankster: {
    id: "prankster",
    name: "Prankster (Iseng)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Dapat menukar kartu 2 pemain lain pada awal Malam ke-1 atau Malam ke-2 (1x pakai). Tidak dapat menukar kartu dengan dirinya sendiri."
  },
  magician: {
    id: "magician",
    name: "Magician (Pesulap)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Pada awal Malam ke-1 dapat menyalin peran 1 pemain lain sehingga ia menduplikat dan memiliki peran tersebut."
  },
  manipulator: {
    id: "manipulator",
    name: "Manipulator",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Setiap malam bisa memilih 1 pemain (tidak boleh memilih orang yang sama kembali) agar target tidak dapat melakukan aksi pada 1 pagi setelah malam pemilihan (voting/skill pagi) dan 1 malam berikutnya."
  },
  lycan: {
    id: "lycan",
    name: "Lycan",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Berpihak pada Tim Warga, namun memiliki aura serigala sehingga terlihat sebagai Werewolf jika diterawang oleh Seer."
  },
  two_sisters: {
    id: "two_sisters",
    name: "Two Sisters (Saudara Kembar)",
    team: "warga",
    teamLabel: "Tim Warga (Pasang 2)",
    isKillingWolf: false,
    desc: "Dua pemain yang saling mengenal sejak awal permainan dan sudah pasti sesama warga, sehingga bisa saling percaya."
  },
  merchant: {
    id: "merchant",
    name: "Merchant (Pedagang)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Berlagak seperti warga biasa, namun ia akan pergi meninggalkan desa pada Pagi Hari ke-3 (tetap ikut menang/kalah bersama Tim Warga)."
  },
  villager: {
    id: "villager",
    name: "Villager (Warga Biasa)",
    team: "warga",
    teamLabel: "Tim Warga",
    isKillingWolf: false,
    desc: "Tidak punya kemampuan malam. Senjatamu adalah pengamatan, logika diskusi, dan suara saat voting siang hari."
  }
};

const ROLE_GROUPS = [
  {
    title: "🐺 Tim Werewolf",
    roles: ["werewolf", "alpha_werewolf", "wolf_seer", "minion", "traitor"]
  },
  {
    title: "😈 Tim Sendiri (Solo)",
    roles: ["psychopath", "demon"]
  },
  {
    title: "🛡️ Tim Warga — Peran Spesial",
    roles: [
      "seer",
      "apprentice_seer",
      "guardian",
      "witch",
      "sentinel",
      "hunter",
      "lovers",
      "orphan",
      "mayor",
      "king",
      "spellcaster",
      "tough_guy",
      "bomber",
      "cursed",
      "naughty_woman",
      "ghost",
      "thief",
      "prankster",
      "magician",
      "manipulator",
      "lycan",
      "two_sisters",
      "merchant"
    ]
  },
  {
    title: "👤 Tim Warga — Dasar",
    roles: ["villager"]
  }
];

const ROLE_ORDER = ROLE_GROUPS.flatMap((g) => g.roles);

// ==========================================
// 3. STATE LOKAL PEMAIN
// ==========================================
let myId = sessionStorage.getItem("ww_myId");
if (!myId) {
  myId = "p_" + Math.random().toString(36).substring(2, 10);
  sessionStorage.setItem("ww_myId", myId);
}

let currentRoomCode = sessionStorage.getItem("ww_roomCode") || null;
let currentRoom = null;
let unsubscribeRoom = null;
let hostTimerInterval = null;
let isTransitioning = false;
let isTimerTicking = false;
let botActionScheduledKey = "";
let autoAdvanceStartedKey = "";

let roleCardRevealed = false;
let lastReadRoleSig = "";
let hasUnreadRoleInfo = false;
let selectedTargetId = null;
let selectedPrankIds = [];
let witchHealTargetId = null;
let witchPoisonTargetId = null;
let lastGameRenderKey = "";
let lastSeenAnnouncementId = null;

// ==========================================
// 4. HELPER UMUM, RANDOM KRIPTOGRAFIS & ROLE
// ==========================================
const $ = (id) => document.getElementById(id);

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function secureRandom() {
  if (window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  }
  return Math.random();
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(secureRandom() * chars.length)];
  }
  return code;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(secureRandom() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom(arr) {
  return arr[Math.floor(secureRandom() * arr.length)];
}

function pickTwoRandom(arr) {
  return shuffle(arr).slice(0, 2);
}

function formatTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function getPlayersArray(room) {
  return Object.values(room?.players || {}).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
}

function getActivePlayers(room) {
  return getPlayersArray(room).filter((p) => !p.isSpectator);
}

function getAlivePlayers(room) {
  return getActivePlayers(room).filter((p) => p.alive);
}

function getTeamBadgeClass(team) {
  if (team === "werewolf") return "badge-wolf";
  if (team === "solo") return "badge-solo";
  return "badge-warga";
}

function isKillingWolfRole(role) {
  return role === "werewolf" || role === "alpha_werewolf";
}

function isSeerCapable(player, room) {
  if (!player) return false;
  if (player.role === "seer") return true;
  if (player.role === "apprentice_seer" && room?.roleState?.apprenticeAwakened?.[player.id]) return true;
  return false;
}

// Manipulator: cek blokir di Pagi ke-N atau Malam ke-(N+1)
function isManipulatedOnDay(playerId, dayCount, roleState) {
  const eff = roleState?.manipulatedEffects?.[playerId];
  return Boolean(eff && eff.blockDay === dayCount);
}

function isManipulatedOnNight(playerId, dayCount, roleState) {
  const eff = roleState?.manipulatedEffects?.[playerId];
  return Boolean(eff && eff.blockNight === dayCount);
}

function isCursedBlocked(player, room) {
  if (!player || !room?.roleState?.cursedBlocked?.[player.id]) return false;
  const r = player.role;
  if (isKillingWolfRole(r) || r === "psychopath" || r === "witch") return true;
  if (r === "demon" && room.dayCount % 2 === 0) return true;
  return false;
}

function isNightActionBlocked(player, room) {
  if (!player) return false;
  if (isManipulatedOnNight(player.id, room.dayCount, room.roleState)) return true;
  if (isCursedBlocked(player, room)) return true;
  return false;
}

// Peran yang beraksi di Sub-Fase Awal Malam (NIGHT_PREP) sebelum aksi malam utama
function isPrepRoleForDay(player, dayCount, roleState) {
  if (!player || !player.alive) return false;
  if (isManipulatedOnNight(player.id, dayCount, roleState)) return false;
  if (dayCount === 1) {
    return ["lovers", "orphan", "thief", "prankster", "magician"].includes(player.role);
  }
  if (dayCount === 2) {
    return player.role === "prankster" && !roleState?.pranksterUsed?.[player.id];
  }
  return false;
}

function getPrepActorsFor(playersObj, dayCount, roleState) {
  return Object.values(playersObj || {}).filter(
    (p) => !p.isSpectator && isPrepRoleForDay(p, dayCount, roleState)
  );
}

function isMandatoryPrepRole(player, dayCount) {
  if (!player || !player.alive || dayCount !== 1) return false;
  return player.role === "lovers" || player.role === "orphan";
}

function hasActiveMainNightSkill(player, room) {
  if (!player || !player.alive) return false;
  if (isNightActionBlocked(player, room)) return false;
  const r = player.role;
  if (isKillingWolfRole(r)) return true;
  if (r === "psychopath") return true;
  if (r === "demon" && room.dayCount % 2 === 0) return true;
  if (isSeerCapable(player, room)) return true;
  if (r === "wolf_seer") return true;
  if (r === "guardian") return true;
  if (r === "spellcaster") return true;
  if (r === "manipulator") return true;
  if (r === "naughty_woman") return true;
  if (r === "ghost" && !room?.roleState?.ghostUsed?.[player.id]) return true;
  if (r === "sentinel" && !room?.roleState?.sentinelUsed?.[player.id]) return true;
  return false;
}

function makeAnnouncementMeta(icon, title, text) {
  return {
    id: `${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    icon,
    title,
    text
  };
}

let lastAnimatedPhaseKey = "";

function applyThemeByPhase(phase, dayCount = 0) {
  document.body.classList.remove("theme-lobby", "theme-day", "theme-night");

  if (["HOME", "LOBBY"].includes(phase)) {
    document.body.classList.add("theme-lobby");
    lastAnimatedPhaseKey = "";
  } else if (["DAY_DISCUSSION", "DAY_VOTING", "HUNTER_SHOT", "GAME_OVER"].includes(phase)) {
    document.body.classList.add("theme-day");
  } else {
    document.body.classList.add("theme-night");
  }

  // Animasi Transisi Judul Sinematik saat berganti fase
  const animKey = `${phase}_${dayCount}`;
  if (animKey === lastAnimatedPhaseKey) return;

  const splashMap = {
    NIGHT_PREP: { icon: "✨", title: `AWAL MALAM KE-${dayCount}`, sub: "Peran rahasia mulai bergerak dalam bayangan..." },
    NIGHT: { icon: "🌙", title: `MALAM HARI KE-${dayCount}`, sub: "Desa tertidur. Waspadalah di balik kegelapan..." },
    NIGHT_WITCH: { icon: "🧪", title: "GILIRAN PENYIHIR", sub: "Ramuan hidup dan mati sedang diracik..." },
    DAY_DISCUSSION: { icon: "☀️", title: `PAGI HARI KE-${dayCount}`, sub: "Matahari terbit. Saatnya berdiskusi di desa!" },
    DAY_VOTING: { icon: "⚖️", title: `VOTING HARI KE-${dayCount}`, sub: "Tentukan siapa yang harus diadili hari ini." },
    HUNTER_SHOT: { icon: "🔫", title: "TEMBAKAN TERAKHIR", sub: "Hunter membidik satu nyawa sebelum gugur!" },
    GAME_OVER: { icon: "🏆", title: "PERMAINAN BERAKHIR", sub: "Tirai misteri desa akhirnya terbuka." }
  };

  const info = splashMap[phase];
  const overlay = $("phase-transition-overlay");
  if (info && overlay) {
    lastAnimatedPhaseKey = animKey;
    $("splash-icon").textContent = info.icon;
    $("splash-title").textContent = info.title;
    $("splash-sub").textContent = info.sub;
    overlay.classList.remove("hidden", "is-showing");
    void overlay.offsetWidth;
    overlay.classList.add("is-showing");
  }
}

function showView(viewId) {
  ["view-home", "view-lobby", "view-game"].forEach((id) => {
    $(id).classList.toggle("hidden", id !== viewId);
  });
  $("top-bar").classList.toggle("hidden", viewId === "view-home");
}

function showHomeError(msg) {
  const el = $("home-error");
  el.textContent = msg;
  el.classList.toggle("hidden", !msg);
}

function showLobbyError(msg) {
  const el = $("lobby-error");
  el.textContent = msg;
  el.classList.toggle("hidden", !msg);
}

function showHostSkipWarning(msg) {
  const el = $("host-skip-warning");
  el.textContent = msg;
  el.classList.toggle("hidden", !msg);
}

function openAnnouncementModal(meta, fallbackText = "") {
  const icon = meta?.icon || "📢";
  const title = meta?.title || "Pengumuman Desa";
  const text = meta?.text || fallbackText || "";
  if (!text) return;

  $("modal-ann-icon").textContent = icon;
  $("modal-ann-title").textContent = title;
  $("modal-ann-text").textContent = text;
  $("modal-announcement").classList.remove("hidden");
}

function closeAnnouncementModal() {
  $("modal-announcement").classList.add("hidden");
}

function updateRoleCardHiddenText() {
  const hiddenEl = $("my-role-hidden");
  if (!hiddenEl) return;
  if (hasUnreadRoleInfo) {
    hiddenEl.innerHTML = `
      <span>🔔 Ada pembaruan peran / info baru! Ketuk untuk membuka</span>
      <small>(Pastikan teman sebelah tidak mengintip)</small>
    `;
  } else {
    hiddenEl.innerHTML = `
      <span>🔒 Ketuk di sini untuk melihat peranmu</span>
      <small>(Pastikan teman sebelah tidak mengintip)</small>
    `;
  }
}

// ==========================================
// 5. HELPER LIVE VOTE TALLY (SIANG & WEREWOLF)
// ==========================================
function calculateVoteSummary(votesMap, eligiblePlayers, allPlayersObj, useMayorWeight = false) {
  const counts = {};
  let abstainCount = 0;
  let totalSubmitted = 0;

  eligiblePlayers.forEach((p) => {
    const v = votesMap?.[p.id];
    if (!v) return;
    totalSubmitted++;
    const weight = useMayorWeight && p.role === "mayor" ? 2 : 1;

    if (v.type === "abstain") {
      abstainCount += weight;
    } else if (v.type === "target" && v.targetId) {
      counts[v.targetId] = (counts[v.targetId] || 0) + weight;
    }
  });

  const rows = Object.entries(counts)
    .map(([targetId, count]) => ({
      targetId,
      name: allPlayersObj?.[targetId]?.name || "?",
      count
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return { rows, counts, abstainCount, totalSubmitted, totalEligible: eligiblePlayers.length };
}

function buildTallyHtml(title, summary, showDetailsList = []) {
  let bodyHtml = "";

  if (summary.totalSubmitted === 0) {
    bodyHtml = `<p class="hint">Belum ada suara yang masuk.</p>`;
  } else {
    const itemRows = summary.rows.map(
      (r) => `
        <div class="tally-row">
          <span><strong>${esc(r.name)}</strong></span>
          <span class="tally-count-badge">${r.count} suara</span>
        </div>
      `
    );

    if (summary.abstainCount > 0) {
      itemRows.push(`
        <div class="tally-row">
          <span>Abstain</span>
          <span class="tally-count-badge tally-count-abstain">${summary.abstainCount} suara</span>
        </div>
      `);
    }
    bodyHtml = `<div class="tally-list">${itemRows.join("")}</div>`;
  }

  const detailHtml = showDetailsList.length > 0
    ? `<p class="hint" style="margin-top:8px;">Rincian tim: ${showDetailsList.join(" • ")}</p>`
    : "";

  return `
    <div class="tally-box">
      <div class="tally-header">
        <span>${title}</span>
        <span class="badge badge-info">${summary.totalSubmitted} / ${summary.totalEligible} masuk</span>
      </div>
      ${bodyHtml}
      ${detailHtml}
    </div>
  `;
}

function buildWolfTallyHtml(room) {
  const aliveWolves = getAlivePlayers(room).filter((p) => isKillingWolfRole(p.role) && !isNightActionBlocked(p, room));
  const actions = room.nightActions?.[room.dayCount] || {};
  const summary = calculateVoteSummary(actions, aliveWolves, room.players, false);

  const details = aliveWolves
    .filter((w) => Boolean(actions[w.id]))
    .map((w) => {
      const a = actions[w.id];
      return a.type === "abstain"
        ? `${esc(w.name)}: Abstain`
        : `${esc(w.name)} → ${esc(room.players?.[a.targetId]?.name)}`;
    });

  return buildTallyHtml("🐺 Suara Tim Werewolf", summary, details);
}

function getEligibleDayVoters(room) {
  const silencedId = room.roleState?.silencedPlayerId || null;
  return getAlivePlayers(room).filter(
    (p) => p.id !== silencedId && !isManipulatedOnDay(p.id, room.dayCount, room.roleState)
  );
}

function buildDayVoteTallyHtml(room) {
  const eligible = getEligibleDayVoters(room);
  const votes = room.dayVotes?.[room.dayCount] || {};
  const summary = calculateVoteSummary(votes, eligible, room.players, true);
  return buildTallyHtml("📊 Jumlah Voting Sementara", summary);
}

// ==========================================
// 6. BUAT, GABUNG, BOT, DAN KELUAR ROOM
// ==========================================
async function createRoom() {
  const name = $("input-name").value.trim();
  if (!name) return showHomeError("Isi nama panggilanmu dulu ya!");
  showHomeError("");

  const code = generateRoomCode();
  const initialRoleConfig = {};
  ROLE_ORDER.forEach((r) => (initialRoleConfig[r] = 0));
  initialRoleConfig.werewolf = 1;
  initialRoleConfig.seer = 1;
  initialRoleConfig.guardian = 1;
  initialRoleConfig.villager = 1;

  const initialRoom = {
    code,
    hostId: myId,
    phase: "LOBBY",
    dayCount: 0,
    announcement: "",
    announcementMeta: null,
    autoAdvance: null,
    settings: {
      mode: "timer",
      nightTime: 45,
      discussTime: 120,
      voteTime: 45
    },
    timer: {
      remaining: 45,
      paused: false
    },
    roleConfig: initialRoleConfig,
    players: {
      [myId]: {
        id: myId,
        name,
        isBot: false,
        isSpectator: false,
        alive: true,
        role: null,
        joinedAt: Date.now()
      }
    }
  };

  try {
    await set(ref(db, `rooms/${code}`), initialRoom);
    enterRoom(code);
  } catch (err) {
    showHomeError("Gagal terhubung ke Firebase. Cek koneksi atau aturan Realtime Database.");
    console.error(err);
  }
}

async function joinRoom() {
  const name = $("input-name").value.trim();
  const code = $("input-room-code").value.trim().toUpperCase();

  if (!name) return showHomeError("Isi nama panggilanmu dulu ya!");
  if (!code) return showHomeError("Masukkan kode room!");
  showHomeError("");

  try {
    const snap = await get(ref(db, `rooms/${code}`));
    if (!snap.exists()) return showHomeError(`Room "${code}" tidak ditemukan.`);

    const room = snap.val();
    const alreadyIn = Boolean(room.players && room.players[myId]);

    if (room.phase !== "LOBBY" && !alreadyIn) {
      return showHomeError("Game di room ini sudah dimulai. Tunggu ronde berikutnya.");
    }

    if (!alreadyIn) {
      await set(ref(db, `rooms/${code}/players/${myId}`), {
        id: myId,
        name,
        isBot: false,
        isSpectator: false,
        alive: true,
        role: null,
        joinedAt: Date.now()
      });
    }
    enterRoom(code);
  } catch (err) {
    showHomeError("Gagal masuk room. Cek koneksi internet.");
    console.error(err);
  }
}

async function addBot() {
  if (!currentRoom || currentRoom.hostId !== myId || currentRoom.phase !== "LOBBY") return;

  const existingNames = new Set(getPlayersArray(currentRoom).map((p) => p.name));
  let num = 1;
  while (existingNames.has(`Bot ${num}`)) {
    num++;
  }

  const botId = "bot_" + Math.random().toString(36).substring(2, 9);
  await set(ref(db, `rooms/${currentRoomCode}/players/${botId}`), {
    id: botId,
    name: `Bot ${num}`,
    isBot: true,
    isSpectator: false,
    alive: true,
    role: null,
    joinedAt: Date.now()
  });
}

async function removeBot(botId) {
  if (!currentRoom || currentRoom.hostId !== myId || currentRoom.phase !== "LOBBY") return;
  await remove(ref(db, `rooms/${currentRoomCode}/players/${botId}`));
}

function enterRoom(code) {
  currentRoomCode = code;
  sessionStorage.setItem("ww_roomCode", code);
  $("display-room-code").textContent = code;
  lastGameRenderKey = "";
  botActionScheduledKey = "";
  autoAdvanceStartedKey = "";
  lastSeenAnnouncementId = null;

  if (unsubscribeRoom) unsubscribeRoom();
  unsubscribeRoom = onValue(ref(db, `rooms/${code}`), (snap) => {
    if (!snap.exists()) {
      alert("Room telah ditutup.");
      cleanupSession();
      return;
    }
    currentRoom = snap.val();
    handleRoomUpdate(currentRoom);
  });
}

async function leaveRoom() {
  if (!currentRoomCode || !currentRoom) return cleanupSession();

  const code = currentRoomCode;
  const remainingHumans = getPlayersArray(currentRoom).filter((p) => p.id !== myId && !p.isBot);

  if (currentRoom.phase === "LOBBY") {
    if (remainingHumans.length === 0) {
      await remove(ref(db, `rooms/${code}`));
    } else {
      await remove(ref(db, `rooms/${code}/players/${myId}`));
      if (currentRoom.hostId === myId) {
        await update(ref(db, `rooms/${code}`), { hostId: remainingHumans[0].id });
      }
    }
  }
  cleanupSession();
}

function cleanupSession() {
  if (unsubscribeRoom) unsubscribeRoom();
  unsubscribeRoom = null;
  stopHostTimer();
  currentRoom = null;
  currentRoomCode = null;
  roleCardRevealed = false;
  lastReadRoleSig = "";
  hasUnreadRoleInfo = false;
  selectedTargetId = null;
  selectedPrankIds = [];
  witchHealTargetId = null;
  witchPoisonTargetId = null;
  lastGameRenderKey = "";
  botActionScheduledKey = "";
  autoAdvanceStartedKey = "";
  lastSeenAnnouncementId = null;
  closeAnnouncementModal();
  applyThemeByPhase("HOME");
  sessionStorage.removeItem("ww_roomCode");
  showView("view-home");
}

// ==========================================
// 7. SINKRONISASI & RENDER UTAMA
// ==========================================
function handleRoomUpdate(room) {
  const isHost = room.hostId === myId;
  applyThemeByPhase(room.phase, room.dayCount);

  if (room.phase === "LOBBY") {
    stopHostTimer();
    roleCardRevealed = false;
    lastReadRoleSig = "";
    hasUnreadRoleInfo = false;
    selectedTargetId = null;
    selectedPrankIds = [];
    witchHealTargetId = null;
    witchPoisonTargetId = null;
    lastGameRenderKey = "";
    botActionScheduledKey = "";
    autoAdvanceStartedKey = "";
    lastSeenAnnouncementId = null;
    closeAnnouncementModal();
    showHostSkipWarning("");
    showView("view-lobby");
    renderLobby(room, isHost);
  } else {
    showView("view-game");
    updateTimerDisplay(room, isHost);
    updateNightProgressDisplay(room);

    const annMeta = room.announcementMeta;
    if (annMeta?.id && annMeta.id !== lastSeenAnnouncementId) {
      lastSeenAnnouncementId = annMeta.id;
      openAnnouncementModal(annMeta, room.announcement);
    }

    const renderKey = JSON.stringify({
      phase: room.phase,
      dayCount: room.dayCount,
      players: room.players,
      prepActions: room.prepActions?.[room.dayCount] || null,
      nightActions: room.nightActions?.[room.dayCount] || null,
      witchActions: room.witchActions?.[room.dayCount] || null,
      witchContext: room.witchContext || null,
      dayVotes: room.dayVotes?.[room.dayCount] || null,
      kingAction: room.kingAction || null,
      seerLogs: room.seerLogs?.[myId] || null,
      wolfSeerLogs: room.wolfSeerLogs?.[myId] || null,
      hunterPending: room.hunterPending || null,
      hunterAction: room.hunterAction || null,
      announcement: room.announcement || "",
      announcementId: room.announcementMeta?.id || null,
      winner: room.winner || null,
      roleState: room.roleState || null,
      mode: room.settings?.mode
    });

    if (renderKey !== lastGameRenderKey) {
      lastGameRenderKey = renderKey;
      showHostSkipWarning("");
      renderGame(room, isHost);
    }

    if (isHost) {
      ensureHostTimerRunning();
      scheduleBotActions(room);
      checkHostAutoTriggers(room);
    } else {
      stopHostTimer();
    }
  }
}

// ==========================================
// 8. RENDER LOBBY & PENGATURAN HOST
// ==========================================
function renderLobby(room, isHost) {
  const players = getPlayersArray(room);
  const activePlayers = getActivePlayers(room);

  $("lobby-player-count").textContent = players.length;
  $("lobby-active-count").textContent = `${activePlayers.length} Pemain Aktif`;

  $("lobby-player-list").innerHTML = players
    .map((p) => {
      const badges = [];
      if (p.id === room.hostId) badges.push(`<span class="badge badge-info">👑 Host</span>`);
      if (p.isBot) badges.push(`<span class="badge badge-info">🤖 Bot</span>`);
      if (p.isSpectator) badges.push(`<span class="badge badge-spec">👁️ Spectator</span>`);
      if (p.id === myId) badges.push(`<span class="badge">Kamu</span>`);

      const removeBtn = isHost && p.isBot
        ? `<button type="button" class="btn-icon btn-remove-bot" data-bot-id="${p.id}" title="Hapus Bot">✖️</button>`
        : "";

      return `
        <li class="player-item">
          <div class="player-name-wrap">
            <strong>${esc(p.name)}</strong>
            ${badges.join("")}
          </div>
          ${removeBtn}
        </li>
      `;
    })
    .join("");

  if (isHost) {
    $("lobby-player-list").querySelectorAll(".btn-remove-bot").forEach((btn) => {
      btn.addEventListener("click", () => removeBot(btn.dataset.botId));
    });
  }

  $("host-bot-bar").classList.toggle("hidden", !isHost);
  $("host-lobby-panel").classList.toggle("hidden", !isHost);
  $("guest-lobby-wait").classList.toggle("hidden", isHost);

  if (!isHost) return;

  const me = room.players?.[myId];
  $("toggle-host-spectator").checked = Boolean(me?.isSpectator);

  const settings = room.settings || { mode: "timer", nightTime: 45, discussTime: 120, voteTime: 45 };
  $("select-timer-mode").value = settings.mode;
  $("timer-inputs-box").classList.toggle("hidden", settings.mode === "manual");

  if (document.activeElement !== $("input-night-time")) $("input-night-time").value = settings.nightTime;
  if (document.activeElement !== $("input-discuss-time")) $("input-discuss-time").value = settings.discussTime;
  if (document.activeElement !== $("input-vote-time")) $("input-vote-time").value = settings.voteTime;

  const cfg = room.roleConfig || {};
  let totalRoles = 0;
  ROLE_ORDER.forEach((r) => (totalRoles += Number(cfg[r] || 0)));

  const summaryEl = $("role-count-summary");
  summaryEl.textContent = `${totalRoles} / ${activePlayers.length} Role`;
  summaryEl.className = "badge " + (totalRoles === activePlayers.length && activePlayers.length >= 3 ? "badge-alive" : "badge-dead");

  const listEl = $("role-config-list");
  const prevScroll = listEl.scrollTop;

  listEl.innerHTML = ROLE_GROUPS.map((grp) => {
    const itemsHtml = grp.roles.map((rKey) => {
      const r = ROLES[rKey];
      const val = Number(cfg[rKey] || 0);
      const reachedMax = r.maxCount !== undefined && val >= r.maxCount;
      return `
        <div class="role-config-item">
          <div>
            <strong>${r.name}</strong>
            <div class="hint">${r.teamLabel}</div>
          </div>
          <div class="role-stepper">
            <button type="button" data-role="${rKey}" data-delta="-1" ${val <= 0 ? "disabled" : ""}>−</button>
            <span>${val}</span>
            <button type="button" data-role="${rKey}" data-delta="1" ${reachedMax ? "disabled" : ""}>+</button>
          </div>
        </div>
      `;
    }).join("");

    return `<div class="role-group-title">${grp.title}</div>${itemsHtml}`;
  }).join("");

  listEl.scrollTop = prevScroll;

  listEl.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rKey = btn.dataset.role;
      const delta = Number(btn.dataset.delta);
      const maxCount = ROLES[rKey]?.maxCount ?? 99;
      const nextVal = Math.min(maxCount, Math.max(0, Number(cfg[rKey] || 0) + delta));
      update(ref(db, `rooms/${currentRoomCode}/roleConfig`), { [rKey]: nextVal });
    });
  });

  const killerCount =
    Number(cfg.werewolf || 0) +
    Number(cfg.alpha_werewolf || 0) +
    Number(cfg.psychopath || 0) +
    Number(cfg.demon || 0);
  const twoSistersInvalid = Number(cfg.two_sisters || 0) === 1;
  const kingInvalid = Number(cfg.king || 0) > 1;
  const demonNoTarget =
    Number(cfg.demon || 0) > 0 && Number(cfg.sentinel || 0) === 0 && Number(cfg.king || 0) === 0;

  const canStart =
    activePlayers.length >= 3 &&
    totalRoles === activePlayers.length &&
    killerCount >= 1 &&
    !twoSistersInvalid &&
    !kingInvalid &&
    !demonNoTarget;

  $("btn-start-game").disabled = !canStart;

  if (activePlayers.length < 3) {
    showLobbyError("Minimal butuh 3 pemain aktif untuk mulai. Klik '🤖 + Tambah Bot' di atas untuk langsung mengetes.");
  } else if (killerCount < 1) {
    showLobbyError("Minimal harus ada 1 peran pembunuh (Werewolf, Alpha Werewolf, Psychopath, atau Demon).");
  } else if (kingInvalid) {
    showLobbyError("Role King (Raja) maksimal hanya boleh 1 dalam satu room.");
  } else if (demonNoTarget) {
    showLobbyError("Role Demon membutuhkan minimal 1 Sentinel atau King di dalam room agar misi kemenangannya aktif.");
  } else if (twoSistersInvalid) {
    showLobbyError("Role Two Sisters harus dipasang minimal 2 (atau 0) agar saling berpasangan.");
  } else if (totalRoles !== activePlayers.length) {
    showLobbyError(`Jumlah role (${totalRoles}) harus sama dengan pemain aktif (${activePlayers.length}).`);
  } else {
    showLobbyError("");
  }
}

// ==========================================
// 9. MULAI GAME & PEMBAGIAN PERAN ACAK (HOST)
// ==========================================
async function startGame() {
  if (!currentRoom || currentRoom.hostId !== myId) return;

  const activePlayers = getActivePlayers(currentRoom);
  const cfg = currentRoom.roleConfig || {};
  const deck = [];

  ROLE_ORDER.forEach((rKey) => {
    const count = Number(cfg[rKey] || 0);
    for (let i = 0; i < count; i++) deck.push(rKey);
  });

  const killerCount =
    Number(cfg.werewolf || 0) +
    Number(cfg.alpha_werewolf || 0) +
    Number(cfg.psychopath || 0) +
    Number(cfg.demon || 0);

  if (
    deck.length !== activePlayers.length ||
    activePlayers.length < 3 ||
    killerCount < 1 ||
    Number(cfg.two_sisters || 0) === 1 ||
    Number(cfg.king || 0) > 1 ||
    (Number(cfg.demon || 0) > 0 && Number(cfg.sentinel || 0) === 0 && Number(cfg.king || 0) === 0)
  ) {
    return;
  }

  // Acak ganda (urutan kartu & urutan pemain) memakai Fisher-Yates + crypto.getRandomValues
  const shuffledDeck = shuffle(deck);
  const shuffledPlayers = shuffle(activePlayers);

  const updatedPlayers = {};
  const toughGuyLives = {};
  let hasSentinel = false;
  let hasKing = false;

  getPlayersArray(currentRoom).forEach((p) => {
    updatedPlayers[p.id] = {
      ...p,
      alive: !p.isSpectator,
      role: null,
      wasTraitor: false,
      wasWolfSeer: false,
      wasOrphan: false,
      leftVillage: false,
      abducted: false,
      abductedReturnDay: null
    };
  });

  shuffledPlayers.forEach((p, idx) => {
    const assigned = shuffledDeck[idx];
    updatedPlayers[p.id].role = assigned;
    updatedPlayers[p.id].alive = true;
    if (assigned === "tough_guy") toughGuyLives[p.id] = 2;
    if (assigned === "sentinel") hasSentinel = true;
    if (assigned === "king") hasKing = true;
  });

  const roleState = {
    guardianLastTarget: {},
    sentinelUsed: {},
    witchHealUsed: {},
    witchPoisonUsed: {},
    kingUsed: {},
    ghostUsed: {},
    pranksterUsed: {},
    apprenticeAwakened: {},
    toughGuyLives,
    toughGuyNotif: {},
    loversPairs: [],
    orphanParents: {},
    cursedBlocked: {},
    manipulatorHistory: {},
    manipulatedEffects: {},
    roleNotif: {},
    demonMission: { hasSentinel, hasKing },
    demonProgress: {},
    silencedPlayerId: null
  };

  const hasNight1Prep = getPrepActorsFor(updatedPlayers, 1, roleState).length > 0;
  const startPhase = hasNight1Prep ? "NIGHT_PREP" : "NIGHT";
  const nightTime = Number(currentRoom.settings?.nightTime || 45);
  const annText = hasNight1Prep
    ? "Malam Hari ke-1 dimulai! Periksa kartu peranmu diam-diam. Peran pengubah kartu & ikatan (Lovers, Orphan, Thief, Prankster, Magician) sedang beraksi terlebih dahulu."
    : "Malam Hari ke-1 telah tiba! Periksa kartu peranmu diam-diam, lalu lakukan aksi malam (atau klik Tidur jika tidak memiliki aksi khusus).";

  botActionScheduledKey = "";
  autoAdvanceStartedKey = "";

  await update(ref(db, `rooms/${currentRoomCode}`), {
    phase: startPhase,
    dayCount: 1,
    players: updatedPlayers,
    announcement: `🌙 ${annText}`,
    announcementMeta: makeAnnouncementMeta("🌙", "Malam Hari ke-1 Dimulai", annText),
    autoAdvance: null,
    prepActions: null,
    nightActions: null,
    witchActions: null,
    witchContext: null,
    dayVotes: null,
    kingAction: null,
    seerLogs: null,
    wolfSeerLogs: null,
    hunterPending: null,
    hunterAction: null,
    winner: null,
    roleState,
    timer: { remaining: nightTime, paused: false }
  });
}

// ==========================================
// 10. AKSI OTOMATIS BOT (DIJALANKAN HOST)
// ==========================================
function scheduleBotActions(room) {
  if (isTransitioning) return;
  const day = room.dayCount;
  const alive = getAlivePlayers(room);

  // 0. Sub-Fase Awal Malam (NIGHT_PREP) Bot
  if (room.phase === "NIGHT_PREP") {
    const prepActions = room.prepActions?.[day] || {};
    const pendingBots = getPrepActorsFor(room.players, day, room.roleState).filter(
      (p) => p.isBot && !prepActions[p.id]
    );
    if (pendingBots.length === 0) return;

    const key = `PREP_${day}_${pendingBots.map((b) => b.id).join(",")}`;
    if (botActionScheduledKey === key) return;
    botActionScheduledKey = key;

    setTimeout(async () => {
      if (!currentRoom || currentRoom.hostId !== myId) return;
      if (currentRoom.phase !== "NIGHT_PREP" || currentRoom.dayCount !== day) return;

      const curAlive = getAlivePlayers(currentRoom);
      const curPrep = currentRoom.prepActions?.[day] || {};
      const updates = {};

      pendingBots.forEach((bot) => {
        if (curPrep[bot.id]) return;
        const others = curAlive.filter((p) => p.id !== bot.id);

        if (bot.role === "lovers" && others.length > 0) {
          updates[bot.id] = { role: "lovers", type: "target", targetId: pickRandom(others).id };
        } else if (bot.role === "orphan" && others.length > 0) {
          updates[bot.id] = { role: "orphan", type: "target", targetId: pickRandom(others).id };
        } else if (bot.role === "prankster" && others.length >= 2) {
          if (day === 1 && secureRandom() < 0.35) {
            updates[bot.id] = { role: "prankster", type: "abstain" };
          } else {
            const pair = pickTwoRandom(others);
            updates[bot.id] = { role: "prankster", type: "swap_two", targets: pair.map((p) => p.id) };
          }
        } else if (["thief", "magician"].includes(bot.role) && others.length > 0) {
          if (secureRandom() < 0.8) {
            updates[bot.id] = { role: bot.role, type: "target", targetId: pickRandom(others).id };
          } else {
            updates[bot.id] = { role: bot.role, type: "abstain" };
          }
        } else {
          updates[bot.id] = { role: bot.role, type: "abstain" };
        }
      });

      if (Object.keys(updates).length > 0) {
        await update(ref(db, `rooms/${currentRoomCode}/prepActions/${day}`), updates);
      }
    }, 1200);
    return;
  }

  // 1. Aksi Malam Utama Bot
  if (room.phase === "NIGHT") {
    const actions = room.nightActions?.[day] || {};
    const pendingBots = alive.filter((p) => p.isBot && !actions[p.id]);
    if (pendingBots.length === 0) return;

    const key = `NIGHT_${day}_${pendingBots.map((b) => b.id).join(",")}`;
    if (botActionScheduledKey === key) return;
    botActionScheduledKey = key;

    setTimeout(async () => {
      if (!currentRoom || currentRoom.hostId !== myId) return;
      if (currentRoom.phase !== "NIGHT" || currentRoom.dayCount !== day) return;

      const curAlive = getAlivePlayers(currentRoom);
      const curActions = currentRoom.nightActions?.[day] || {};
      const updates = {};

      pendingBots.forEach((bot) => {
        if (curActions[bot.id]) return;

        if (!hasActiveMainNightSkill(bot, currentRoom)) {
          updates[bot.id] = { role: bot.role, type: "sleep" };
          return;
        }

        if (bot.role === "sentinel") {
          if (!currentRoom.roleState?.sentinelUsed?.[bot.id] && secureRandom() < 0.25) {
            updates[bot.id] = { role: "sentinel", type: "village_shield" };
          } else {
            updates[bot.id] = { role: "sentinel", type: "sleep" };
          }
          return;
        }

        if (bot.role === "ghost") {
          const others = curAlive.filter((p) => p.id !== bot.id);
          if (!currentRoom.roleState?.ghostUsed?.[bot.id] && others.length > 0 && secureRandom() < 0.45) {
            updates[bot.id] = { role: "ghost", type: "target", targetId: pickRandom(others).id };
          } else {
            updates[bot.id] = { role: "ghost", type: "abstain" };
          }
          return;
        }

        let targets = [];
        if (isKillingWolfRole(bot.role)) {
          targets = curAlive.filter((p) => ROLES[p.role]?.team !== "werewolf");
        } else if (bot.role === "psychopath" || bot.role === "demon") {
          targets = curAlive.filter((p) => p.id !== bot.id);
        } else if (isSeerCapable(bot, currentRoom) || bot.role === "wolf_seer") {
          targets = curAlive.filter((p) => p.id !== bot.id && (bot.role !== "wolf_seer" || ROLES[p.role]?.team !== "werewolf"));
        } else if (bot.role === "guardian") {
          const lastProt = currentRoom.roleState?.guardianLastTarget?.[bot.id];
          targets = curAlive.filter((p) => p.id !== lastProt);
        } else if (bot.role === "manipulator") {
          const prevChosen = new Set(currentRoom.roleState?.manipulatorHistory?.[bot.id] || []);
          targets = curAlive.filter((p) => p.id !== bot.id && !prevChosen.has(p.id));
        } else if (bot.role === "spellcaster" || bot.role === "naughty_woman") {
          targets = curAlive.filter((p) => p.id !== bot.id);
        }

        if (targets.length > 0) {
          updates[bot.id] = {
            role: bot.role,
            type: "target",
            targetId: pickRandom(targets).id
          };
        } else {
          updates[bot.id] = { role: bot.role, type: "abstain" };
        }
      });

      if (Object.keys(updates).length > 0) {
        await update(ref(db, `rooms/${currentRoomCode}/nightActions/${day}`), updates);
      }
    }, 1200);
    return;
  }

  // 2. Sub-Fase Witch jika Bot
  if (room.phase === "NIGHT_WITCH") {
    const wActions = room.witchActions?.[day] || {};
    const pendingWitchBots = alive.filter(
      (p) => p.isBot && p.role === "witch" && !isNightActionBlocked(p, room) && !wActions[p.id]
    );
    if (pendingWitchBots.length === 0) return;

    const key = `WITCH_${day}_${pendingWitchBots.map((b) => b.id).join(",")}`;
    if (botActionScheduledKey === key) return;
    botActionScheduledKey = key;

    setTimeout(async () => {
      if (!currentRoom || currentRoom.hostId !== myId) return;
      if (currentRoom.phase !== "NIGHT_WITCH" || currentRoom.dayCount !== day) return;

      const curAlive = getAlivePlayers(currentRoom);
      const victims = currentRoom.witchContext?.victims || [];
      const updates = {};

      pendingWitchBots.forEach((bot) => {
        const healAvail = !currentRoom.roleState?.witchHealUsed?.[bot.id];
        const poisonAvail = !currentRoom.roleState?.witchPoisonUsed?.[bot.id];

        let healTargetId = null;
        if (healAvail && victims.length > 0 && secureRandom() < 0.65) {
          healTargetId = pickRandom(victims).id;
        }

        let poisonTarget = null;
        if (poisonAvail && secureRandom() < 0.3) {
          const victimIds = new Set(victims.map((v) => v.id));
          const candidates = curAlive.filter((p) => p.id !== bot.id && !victimIds.has(p.id));
          if (candidates.length > 0) poisonTarget = pickRandom(candidates).id;
        }

        updates[bot.id] = {
          done: true,
          healTargetId,
          poisonTargetId: poisonTarget
        };
      });

      await update(ref(db, `rooms/${currentRoomCode}/witchActions/${day}`), updates);
    }, 1200);
    return;
  }

  // 3. Voting Siang Bot
  if (room.phase === "DAY_VOTING") {
    const votes = room.dayVotes?.[day] || {};
    const eligible = getEligibleDayVoters(room);
    const pendingBots = eligible.filter((p) => p.isBot && !votes[p.id]);
    if (pendingBots.length === 0) return;

    const key = `VOTE_${day}_${pendingBots.map((b) => b.id).join(",")}`;
    if (botActionScheduledKey === key) return;
    botActionScheduledKey = key;

    setTimeout(async () => {
      if (!currentRoom || currentRoom.hostId !== myId) return;
      if (currentRoom.phase !== "DAY_VOTING" || currentRoom.dayCount !== day) return;

      const curAlive = getAlivePlayers(currentRoom);
      const curVotes = currentRoom.dayVotes?.[day] || {};
      const updates = {};

      pendingBots.forEach((bot) => {
        if (curVotes[bot.id]) return;
        const candidates = curAlive.filter((p) => p.id !== bot.id);
        if (candidates.length > 0 && secureRandom() < 0.78) {
          updates[bot.id] = { type: "target", targetId: pickRandom(candidates).id };
        } else {
          updates[bot.id] = { type: "abstain" };
        }
      });

      if (Object.keys(updates).length > 0) {
        await update(ref(db, `rooms/${currentRoomCode}/dayVotes/${day}`), updates);
      }
    }, 1200);
    return;
  }

  // 4. Tembakan Hunter jika Bot
  if (room.phase === "HUNTER_SHOT" && room.hunterPending?.hunterId && !room.hunterAction) {
    const hunter = room.players?.[room.hunterPending.hunterId];
    if (!hunter?.isBot) return;

    const key = `HUNTER_${day}_${hunter.id}`;
    if (botActionScheduledKey === key) return;
    botActionScheduledKey = key;

    setTimeout(async () => {
      if (!currentRoom || currentRoom.hostId !== myId || currentRoom.phase !== "HUNTER_SHOT") return;
      const targets = getAlivePlayers(currentRoom).filter((p) => p.id !== hunter.id);
      const targetId = targets.length > 0 ? pickRandom(targets).id : null;
      if (targetId) {
        await set(ref(db, `rooms/${currentRoomCode}/hunterAction`), {
          hunterId: hunter.id,
          targetId
        });
      } else {
        await resolveHunterShot(null);
      }
    }, 1200);
  }
}

// ==========================================
// 11. RENDER HALAMAN PERMAINAN
// ==========================================
function updateTimerDisplay(room, isHost) {
  const isManual = room.settings?.mode === "manual";
  const timerEl = $("timer-display");
  const pauseBtn = $("btn-host-pause");
  const aa = room.autoAdvance;
  const isAutoCounting = Boolean(aa?.active && aa.phase === room.phase && aa.dayCount === room.dayCount);

  if (room.phase === "GAME_OVER") {
    timerEl.textContent = "SELESAI";
  } else if (room.phase === "HUNTER_SHOT") {
    timerEl.textContent = "🎯 BIDIK";
  } else if (isAutoCounting) {
    const pausedTxt = room.timer?.paused ? "⏸️ " : "⏭️ ";
    timerEl.textContent = `${pausedTxt}${aa.remaining} dtk`;
  } else if (isManual) {
    timerEl.textContent = room.phase === "NIGHT_WITCH" ? "🧪 MANUAL" : "MANUAL";
  } else {
    const pausedTxt = room.timer?.paused ? "⏸️ " : "";
    timerEl.textContent = pausedTxt + formatTime(room.timer?.remaining);
  }

  $("host-game-controls").classList.toggle("hidden", !isHost || room.phase === "GAME_OVER");
  if (isHost) {
    const hidePause = (isManual && !isAutoCounting) || room.phase === "HUNTER_SHOT";
    pauseBtn.classList.toggle("hidden", hidePause);
    pauseBtn.textContent = room.timer?.paused ? "▶️ Lanjutkan" : "⏸️ Pause";
  }
}

function updateNightProgressDisplay(room) {
  const box = $("night-progress-box");
  if (!box) return;

  if (!["NIGHT_PREP", "NIGHT", "NIGHT_WITCH"].includes(room.phase)) {
    box.classList.add("hidden");
    return;
  }

  box.classList.remove("hidden");
  const aa = room.autoAdvance;
  const isAutoCounting = Boolean(aa?.active && aa.phase === room.phase && aa.dayCount === room.dayCount);

  if (isAutoCounting) {
    box.classList.add("is-ready");
    const sec = Math.max(1, Number(aa.remaining || 1));
    const pauseNote = room.timer?.paused ? " (Dijeda Host)" : "";
    if (room.phase === "NIGHT_WITCH") {
      box.textContent = `✅ Semua pemain sudah melakukan aksi! Menuju pagi hari dalam ${sec} detik...${pauseNote}`;
    } else if (room.phase === "NIGHT_PREP") {
      box.textContent = `✅ Aksi awal malam selesai! Lanjut ke aksi malam utama dalam ${sec} detik...${pauseNote}`;
    } else {
      box.textContent = `✅ Pemain lain sudah melakukan aksi, lanjut otomatis dalam ${sec} detik...${pauseNote}`;
    }
  } else {
    box.classList.remove("is-ready");
    box.textContent = "⏳ Menunggu pemain melakukan aksi...";
  }
}

function renderGame(room, isHost) {
  const me = room.players?.[myId];
  const isSpec = Boolean(me?.isSpectator);

  // 1. Phase Banner
  const banner = $("phase-banner");
  banner.className = "card phase-banner";

  if (room.phase === "NIGHT_PREP") {
    banner.classList.add("phase-prep");
    $("phase-title").textContent = `✨ Awal Malam ke-${room.dayCount}`;
    $("phase-subtitle").textContent = "Peran pengubah kartu & ikatan sedang beraksi terlebih dahulu.";
  } else if (room.phase === "NIGHT") {
    banner.classList.add("phase-night");
    $("phase-title").textContent = `🌙 Malam Hari ke-${room.dayCount}`;
    $("phase-subtitle").textContent = "Semua warga melakukan aksi malam atau tidur.";
  } else if (room.phase === "NIGHT_WITCH") {
    banner.classList.add("phase-night");
    $("phase-title").textContent = `🧪 Malam Hari ke-${room.dayCount} (Giliran Penyihir)`;
    $("phase-subtitle").textContent = "Penyihir sedang menentukan apakah akan memakai ramuannya...";
  } else if (room.phase === "DAY_DISCUSSION") {
    banner.classList.add("phase-day");
    $("phase-title").textContent = `☀️ Diskusi Siang Hari ke-${room.dayCount}`;
    $("phase-subtitle").textContent = "Berdiskusilah di tongkrongan untuk mencari penjahat!";
  } else if (room.phase === "DAY_VOTING") {
    banner.classList.add("phase-vote");
    $("phase-title").textContent = `⚖️ Voting Siang Hari ke-${room.dayCount}`;
    const minVotes = Math.floor(getAlivePlayers(room).length / 2) + 1;
    $("phase-subtitle").textContent = `Minimal ${minVotes} suara (dan tidak seri) untuk mengeksekusi warga.`;
  } else if (room.phase === "HUNTER_SHOT") {
    banner.classList.add("phase-vote");
    $("phase-title").textContent = `🔫 Tembakan Terakhir Hunter`;
    $("phase-subtitle").textContent = "Hunter telah gugur dan sedang membidik 1 target untuk ikut mati!";
  } else if (room.phase === "GAME_OVER") {
    banner.classList.add("phase-over");
    $("phase-title").textContent = `🏆 Permainan Selesai!`;
    $("phase-subtitle").textContent = room.winner?.title || "";
  }

  // 2. Pengumuman Ringkas
  $("announcement-box").classList.toggle("hidden", !room.announcement);
  $("announcement-text").textContent = room.announcement || "";

  // 3. Kartu Peran Pribadi
  $("my-role-card-wrapper").classList.toggle("hidden", isSpec);
  if (!isSpec && me && me.role) {
    const r = ROLES[me.role];
    $("my-role-name").textContent = r.name;
    $("my-role-team").textContent = r.teamLabel;
    $("my-role-team").className = "badge " + getTeamBadgeClass(r.team);
    $("my-role-desc").textContent = r.desc;

    const statusBadge = $("my-status-badge");
    if (me.abducted) {
      statusBadge.textContent = "👻 Diculik Ghost";
      statusBadge.className = "badge badge-spec";
    } else if (me.leftVillage) {
      statusBadge.textContent = "🧳 Pergi dari Desa";
      statusBadge.className = "badge badge-info";
    } else {
      statusBadge.textContent = me.alive ? "Hidup" : "💀 Mati";
      statusBadge.className = "badge " + (me.alive ? "badge-alive" : "badge-dead");
    }

    const extraEl = $("my-extra-info");
    const extraLines = [];

    if (room.roleState?.roleNotif?.[myId]) {
      extraLines.push(`<strong>🔄 Info Perubahan Peran:</strong> ${esc(room.roleState.roleNotif[myId])}`);
    }

    const manipEff = room.roleState?.manipulatedEffects?.[myId];
    if (manipEff && (manipEff.blockDay === room.dayCount || manipEff.blockNight >= room.dayCount)) {
      extraLines.push(
        `<strong>🌀 Efek Manipulator:</strong> Kamu tidak dapat melakukan aksi pada Pagi/Voting Hari ke-${manipEff.blockDay} dan Malam ke-${manipEff.blockNight}!`
      );
    }

    if (room.roleState?.cursedBlocked?.[myId]) {
      extraLines.push(`<strong>💀 Kutukan Cursed:</strong> Kamu dikutuk dan tidak bisa melakukan aksi di malam aktif berikutnya!`);
    }

    if (ROLES[me.role]?.team === "werewolf") {
      const pack = getActivePlayers(room).filter(
        (p) => isKillingWolfRole(p.role) || p.role === "wolf_seer"
      );
      if (pack.length > 0) {
        extraLines.push(
          `<strong>🐺 Kawanan Werewolf:</strong> ${pack
            .map((w) => `${esc(w.name)} (${ROLES[w.role]?.name})${w.alive ? "" : " 💀"}`)
            .join(", ")}`
        );
      }
      if (me.role === "minion") {
        extraLines.push(`<em>Catatan: Werewolf tidak mengetahui bahwa kamu adalah Minion.</em>`);
      }
    }

    if (me.wasTraitor) {
      extraLines.push(`<strong>⚡ Status Traitor:</strong> Kamu telah bangkit menjadi Werewolf!`);
    }
    if (me.wasOrphan) {
      extraLines.push(`<strong>🔪 Status Orphan:</strong> Orang tuamu dibunuh! Kamu telah berubah menjadi Psychopath (Menang Sendiri)!`);
    }

    if (me.role === "orphan" && room.roleState?.orphanParents?.[myId]) {
      const parent = room.players?.[room.roleState.orphanParents[myId]];
      if (parent) {
        extraLines.push(`<strong>👨‍👧 Orang Tuamu:</strong> ${esc(parent.name)} ${parent.alive ? "" : "💀"}`);
      }
    }

    if (me.role === "demon") {
      const dm = room.roleState?.demonMission || {};
      const dp = room.roleState?.demonProgress?.[myId] || {};
      const targetsTxt = [];
      if (dm.hasSentinel) targetsTxt.push(`Sentinel (${dp.sentinel ? "✅ Terbunuh" : "Belum"})`);
      if (dm.hasKing) targetsTxt.push(`King (${dp.king ? "✅ Terbunuh" : "Belum"})`);
      extraLines.push(`<strong>😈 Misi Kemenangan Demon (Malam Genap):</strong> ${targetsTxt.join(" + ") || "Bertahan hidup"}`);
    }

    if (me.role === "apprentice_seer" && room.roleState?.apprenticeAwakened?.[myId]) {
      extraLines.push(`<strong>🔮 Pewaris Seer:</strong> Seer utama telah gugur! Kamu kini memiliki kemampuan menerawang tiap malam.`);
    }

    if (me.role === "two_sisters") {
      const sisters = getActivePlayers(room).filter((p) => p.role === "two_sisters" && p.id !== myId);
      if (sisters.length > 0) {
        extraLines.push(
          `<strong>👯 Saudara Kembarmu (Pasti Warga):</strong> ${sisters.map((s) => esc(s.name) + (s.alive ? "" : " 💀")).join(", ")}`
        );
      }
    }

    const pairs = room.roleState?.loversPairs || [];
    const myPartners = [];
    pairs.forEach((pair) => {
      if (Array.isArray(pair) && pair.includes(myId)) {
        const partnerId = pair.find((id) => id !== myId);
        if (partnerId && !myPartners.includes(partnerId)) myPartners.push(partnerId);
      }
    });
    if (myPartners.length > 0) {
      const partnerNames = myPartners
        .map((pid) => {
          const p = room.players?.[pid];
          return p ? `${esc(p.name)}${p.alive ? "" : " 💀"}` : "?";
        })
        .join(", ");
      extraLines.push(
        `<strong>💘 Pasangan Kekasihmu:</strong> ${partnerNames} (Jika salah satu mati, yang lain ikut mati)`
      );
    }

    if (me.role === "tough_guy") {
      const lives = room.roleState?.toughGuyLives?.[myId] ?? 2;
      const attackedNight = room.roleState?.toughGuyNotif?.[myId];
      extraLines.push(`<strong>💪 Sisa Nyawa Serangan Malam:</strong> ${lives} nyawa`);
      if (attackedNight) {
        extraLines.push(`<strong>⚠️ Peringatan:</strong> Kamu sempat diserang pada Malam ke-${attackedNight}!`);
      }
    }

    if (me.role === "witch") {
      const healLeft = !room.roleState?.witchHealUsed?.[myId];
      const poisonLeft = !room.roleState?.witchPoisonUsed?.[myId];
      extraLines.push(
        `<strong>🧪 Stok Ramuan:</strong> Ramuan Hidup (${healLeft ? "Tersedia" : "Habis"}) • Ramuan Racun (${poisonLeft ? "Tersedia" : "Habis"})`
      );
    }

    if (me.role === "sentinel") {
      const used = Boolean(room.roleState?.sentinelUsed?.[myId]);
      extraLines.push(`<strong>🛡️ Perisai Satu Desa:</strong> ${used ? "Sudah terpakai" : "Tersedia (1x pakai)"}`);
    }
    if (me.role === "king") {
      const used = Boolean(room.roleState?.kingUsed?.[myId]);
      extraLines.push(`<strong>👑 Titah Raja:</strong> ${used ? "Sudah terpakai" : "Tersedia saat voting (1x pakai)"}`);
    }
    if (me.role === "ghost") {
      const used = Boolean(room.roleState?.ghostUsed?.[myId]);
      extraLines.push(`<strong>👻 Penculikan Palsu:</strong> ${used ? "Sudah terpakai" : "Tersedia (1x pakai)"}`);
    }

    if (isSeerCapable(me, room)) {
      const logs = Object.values(room.seerLogs?.[myId] || {});
      if (logs.length > 0) {
        extraLines.push(
          `<strong>🔮 Catatan Terawangan:</strong><br/>` +
            logs.map((l) => `Malam ${l.night}: <strong>${esc(l.targetName)}</strong> = ${l.result}`).join("<br/>")
        );
      }
    }

    if (me.role === "wolf_seer") {
      const logs = Object.values(room.wolfSeerLogs?.[myId] || {});
      if (logs.length > 0) {
        extraLines.push(
          `<strong>🐺🔮 Catatan Wolf Seer:</strong><br/>` +
            logs.map((l) => `Malam ${l.night}: <strong>${esc(l.targetName)}</strong> = ${l.result}`).join("<br/>")
        );
      }
    }

    const extraHtml = extraLines.join("<br/>");
    extraEl.innerHTML = extraHtml;
    extraEl.classList.toggle("hidden", !extraHtml);

    const roleSig = `${me.role}|${extraHtml}`;
    if (roleSig !== lastReadRoleSig) {
      if (roleCardRevealed) {
        lastReadRoleSig = roleSig;
        hasUnreadRoleInfo = false;
      } else if (lastReadRoleSig !== "") {
        hasUnreadRoleInfo = true;
      } else if (
        room.roleState?.roleNotif?.[myId] ||
        Boolean(manipEff) ||
        room.roleState?.cursedBlocked?.[myId] ||
        myPartners.length > 0 ||
        room.roleState?.toughGuyNotif?.[myId] ||
        room.roleState?.apprenticeAwakened?.[myId] ||
        me.wasTraitor ||
        me.wasOrphan
      ) {
        hasUnreadRoleInfo = true;
      }
    }

    updateRoleCardHiddenText();
    $("my-role-hidden").classList.toggle("hidden", roleCardRevealed);
    $("my-role-revealed").classList.toggle("hidden", !roleCardRevealed);
  }

  // 4. Panel Aksi Dinamis
  renderActionPanel(room, me, isHost);

  // 5. Panel Spectator (God View)
  $("spectator-panel").classList.toggle("hidden", !isSpec);
  if (isSpec) renderSpectatorPanel(room);

  // 6. Daftar Status Pemain
  renderGamePlayerList(room);
}

function renderActionPanel(room, me, isHost) {
  const panel = $("action-panel");
  const isSpec = Boolean(me?.isSpectator);

  // --- GAME OVER ---
  if (room.phase === "GAME_OVER") {
    const active = getActivePlayers(room);
    panel.innerHTML = `
      <div class="text-center">
        <h2>${esc(room.winner?.title || "Game Selesai")}</h2>
        <p class="hint" style="margin-bottom:14px;">${esc(room.winner?.desc || "")}</p>
      </div>
      <h3>🎭 Pembukaan Semua Peran</h3>
      <div style="margin-bottom:14px;">
        ${active.map((p) => {
          const rObj = ROLES[p.role];
          const statusTag = p.leftVillage ? "🧳 Pergi" : p.abducted ? "👻 Diculik" : p.alive ? "" : "💀";
          return `
            <div class="spec-row">
              <span>${esc(p.name)} ${p.isBot ? "🤖" : ""} ${statusTag}</span>
              <span class="badge ${getTeamBadgeClass(rObj?.team)}">${rObj?.name || "-"}</span>
            </div>
          `;
        }).join("")}
      </div>
      ${isHost ? `<button id="btn-back-lobby" class="btn btn-primary btn-full">🔄 Main Lagi (Kembali ke Lobby)</button>` : `<p class="hint text-center">Menunggu Host memulai ronde baru...</p>`}
    `;
    if (isHost) {
      $("btn-back-lobby").addEventListener("click", resetToLobby);
    }
    return;
  }

  // --- HUNTER SHOT ---
  if (room.phase === "HUNTER_SHOT") {
    const pending = room.hunterPending;
    const isMeHunter = pending && pending.hunterId === myId;

    if (!isMeHunter) {
      const hunterName = room.players?.[pending?.hunterId]?.name || "Hunter";
      panel.innerHTML = `
        <div class="status-box">
          🔫 <strong>${esc(hunterName)} (Hunter)</strong> sedang memilih 1 warga untuk ditembak sebelum mati...
        </div>
      `;
      return;
    }

    const targets = getAlivePlayers(room).filter((p) => p.id !== myId);
    if (!targets.some((t) => t.id === selectedTargetId)) selectedTargetId = null;

    panel.innerHTML = `
      <h3>🔫 Pilih Target Tembakan Terakhirmu!</h3>
      <p class="hint">Kamu telah mati. Pilih 1 pemain yang masih hidup untuk ikut mati bersamamu.</p>
      <div class="target-grid">
        ${targets.map((t) => `
          <button type="button" class="target-btn ${selectedTargetId === t.id ? "selected" : ""}" data-target="${t.id}">
            ${esc(t.name)}
          </button>
        `).join("")}
      </div>
      <button id="btn-confirm-hunter" class="btn btn-primary btn-full" ${selectedTargetId ? "" : "disabled"}>🔫 Tembak Target</button>
    `;

    bindTargetButtons(panel, () => {
      $("btn-confirm-hunter").disabled = !selectedTargetId;
    });

    $("btn-confirm-hunter").addEventListener("click", async () => {
      if (!selectedTargetId) return;
      await set(ref(db, `rooms/${currentRoomCode}/hunterAction`), {
        hunterId: myId,
        targetId: selectedTargetId
      });
      selectedTargetId = null;
    });
    return;
  }

  // --- JIKA SPECTATOR ATAU MATI / DICULIK / PERGI ---
  if (isSpec) {
    const liveVoteHtml = room.phase === "DAY_VOTING" ? buildDayVoteTallyHtml(room) : "";
    const liveWolfHtml = room.phase === "NIGHT" ? buildWolfTallyHtml(room) : "";
    panel.innerHTML = `
      <p class="hint text-center">👁️ Kamu berada dalam Mode Spectator. Pantau jalannya permainan lewat Panel God View di bawah.</p>
      ${liveWolfHtml}
      ${liveVoteHtml}
    `;
    return;
  }

  if (!me?.alive) {
    const liveVoteHtml = room.phase === "DAY_VOTING" ? buildDayVoteTallyHtml(room) : "";
    let deadMsg = "💀 Kamu sudah mati. Tetap diam dan saksikan sisa permainan!";
    if (me?.abducted) {
      deadMsg = "👻 Kamu sedang diculik oleh Ghost! Warga melihat berita kematian palsu tentangmu. Tetap diam dulu — kamu akan hidup kembali besok pagi!";
    } else if (me?.leftVillage) {
      deadMsg = "🧳 Kamu (Merchant) telah pergi meninggalkan desa pada pagi ke-3 dan tetap ikut menang/kalah bersama Tim Warga.";
    }
    panel.innerHTML = `
      <div class="status-box status-box-dead">${deadMsg}</div>
      ${liveVoteHtml}
    `;
    return;
  }

  // --- SUB-FASE AWAL MALAM (NIGHT_PREP: Lovers, Orphan, Thief, Prankster, Magician) ---
  if (room.phase === "NIGHT_PREP") {
    if (!isPrepRoleForDay(me, room.dayCount, room.roleState)) {
      const manipBlockedNote = isManipulatedOnNight(myId, room.dayCount, room.roleState)
        ? `<div class="status-box status-box-dead" style="margin-top:10px;">🌀 Kamu sedang dimanipulasi dan tidak bisa beraksi di malam ini!</div>`
        : "";
      panel.innerHTML = `
        <div class="text-center">
          <h3>✨ Awal Malam ke-${room.dayCount}</h3>
          <p class="hint">Peran pengubah kartu & ikatan sedang menentukan pilihannya. Tunggu sebentar sebelum aksi malam utama dimulai...</p>
          ${manipBlockedNote}
        </div>
      `;
      return;
    }

    const prepAct = room.prepActions?.[room.dayCount]?.[myId];
    if (prepAct) {
      let msg = "✅ Pilihan awal malammu telah terkunci. Menunggu pemain lain...";
      if (prepAct.type === "abstain") msg = "✅ Kamu memilih <strong>Abstain</strong> di awal malam ini.";
      else if (prepAct.type === "swap_two") {
        const n = (prepAct.targets || []).map((id) => esc(room.players?.[id]?.name)).join(" ↔ ");
        msg = `🃏 Kamu menukar kartu <strong>${n}</strong>!`;
      } else if (prepAct.targetId) {
        msg = `✅ Pilihanmu terkunci pada <strong>${esc(room.players?.[prepAct.targetId]?.name)}</strong>.`;
      }
      panel.innerHTML = `<div class="status-box">${msg}</div>`;
      return;
    }

    const others = getAlivePlayers(room).filter((p) => p.id !== myId);

    // PRANKSTER: Pilih 2 pemain lain untuk ditukar kartunya (bisa abstain di Malam 1 / 2)
    if (me.role === "prankster") {
      selectedPrankIds = selectedPrankIds.filter((id) => others.some((o) => o.id === id));

      panel.innerHTML = `
        <h3>🃏 Prankster — Tukar Kartu 2 Pemain Lain (1x Pakai)</h3>
        <p class="hint">Pilih tepat 2 pemain lain (bukan dirimu sendiri) untuk saling bertukar peran. Kamu bisa pakai di Malam 1 atau simpan untuk Malam 2.</p>
        <div class="target-grid">
          ${others.map((t) => `
            <button type="button" class="target-btn ${selectedPrankIds.includes(t.id) ? "selected" : ""}" data-prank="${t.id}">
              ${esc(t.name)}
            </button>
          `).join("")}
        </div>
        <div class="action-btn-row">
          <button id="btn-prank-confirm" class="btn btn-primary" ${selectedPrankIds.length === 2 ? "" : "disabled"}>
            🃏 Tukar (${selectedPrankIds.length}/2)
          </button>
          <button id="btn-prank-abstain" class="btn btn-secondary">Abstain</button>
        </div>
      `;

      panel.querySelectorAll("[data-prank]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.prank;
          if (selectedPrankIds.includes(id)) {
            selectedPrankIds = selectedPrankIds.filter((x) => x !== id);
          } else if (selectedPrankIds.length < 2) {
            selectedPrankIds.push(id);
          }
          panel.querySelectorAll("[data-prank]").forEach((b) => {
            b.classList.toggle("selected", selectedPrankIds.includes(b.dataset.prank));
          });
          const confirmBtn = $("btn-prank-confirm");
          confirmBtn.disabled = selectedPrankIds.length !== 2;
          confirmBtn.textContent = `🃏 Tukar (${selectedPrankIds.length}/2)`;
        });
      });

      $("btn-prank-confirm").addEventListener("click", async () => {
        if (selectedPrankIds.length !== 2) return;
        const pair = [...selectedPrankIds];
        selectedPrankIds = [];
        await set(ref(db, `rooms/${currentRoomCode}/prepActions/${room.dayCount}/${myId}`), {
          role: "prankster",
          type: "swap_two",
          targets: pair
        });
      });

      $("btn-prank-abstain").addEventListener("click", async () => {
        selectedPrankIds = [];
        await set(ref(db, `rooms/${currentRoomCode}/prepActions/${room.dayCount}/${myId}`), {
          role: "prankster",
          type: "abstain"
        });
      });
      return;
    }

    // LOVERS, ORPHAN (Wajib), THIEF, MAGICIAN (Opsional)
    if (!others.some((t) => t.id === selectedTargetId)) selectedTargetId = null;

    const prepCopy = {
      lovers: {
        title: "💘 Lovers — Pilih 1 Pasanganmu (Wajib)",
        hint: "Pilih 1 pemain lain menjadi pasangan kekasihmu. Jika salah satu mati, yang lain ikut mati.",
        btn: "💘 Kunci Pasangan",
        mandatory: true
      },
      orphan: {
        title: "👨‍👧 Orphan — Pilih 1 Orang Tua (Wajib)",
        hint: "Pilih 1 pemain lain sebagai orang tuamu. Jika ia mati dibunuh (bukan divoting), kamu berubah menjadi Psychopath!",
        btn: "👨‍👧 Kunci Orang Tua",
        mandatory: true
      },
      thief: {
        title: "🕵️ Thief — Tukar Kartu dengan 1 Pemain",
        hint: "Kamu akan mengambil peran target (beserta timnya), dan target berubah menjadi Villager biasa.",
        btn: "🕵️ Tukar Kartu",
        mandatory: false
      },
      magician: {
        title: "🎩 Magician — Salin Peran 1 Pemain",
        hint: "Kamu akan menduplikat dan memiliki peran yang sama dengan pemain yang kamu pilih.",
        btn: "🎩 Salin Peran",
        mandatory: false
      }
    }[me.role];

    panel.innerHTML = `
      <h3>${prepCopy.title}</h3>
      <p class="hint">${prepCopy.hint}</p>
      <div class="target-grid">
        ${others.map((t) => `
          <button type="button" class="target-btn ${selectedTargetId === t.id ? "selected" : ""}" data-target="${t.id}">
            ${esc(t.name)}
          </button>
        `).join("")}
      </div>
      <div class="action-btn-row">
        <button id="btn-prep-confirm" class="btn btn-primary" ${selectedTargetId ? "" : "disabled"}>${prepCopy.btn}</button>
        ${prepCopy.mandatory ? "" : `<button id="btn-prep-abstain" class="btn btn-secondary">Abstain</button>`}
      </div>
    `;

    bindTargetButtons(panel, () => {
      $("btn-prep-confirm").disabled = !selectedTargetId;
    });

    $("btn-prep-confirm").addEventListener("click", async () => {
      if (!selectedTargetId) return;
      const targetId = selectedTargetId;
      selectedTargetId = null;
      await set(ref(db, `rooms/${currentRoomCode}/prepActions/${room.dayCount}/${myId}`), {
        role: me.role,
        type: "target",
        targetId
      });
    });

    const absBtn = $("btn-prep-abstain");
    if (absBtn) {
      absBtn.addEventListener("click", async () => {
        selectedTargetId = null;
        await set(ref(db, `rooms/${currentRoomCode}/prepActions/${room.dayCount}/${myId}`), {
          role: me.role,
          type: "abstain"
        });
      });
    }
    return;
  }

  // --- SUB-FASE WITCH (NIGHT_WITCH) ---
  if (room.phase === "NIGHT_WITCH") {
    if (me.role !== "witch" || isNightActionBlocked(me, room)) {
      panel.innerHTML = `
        <div class="text-center">
          <h3>🧪 Malam Belum Usai</h3>
          <p class="hint">Penyihir sedang meracik ramuan di pondoknya... Harap tunggu sebentar.</p>
        </div>
      `;
      return;
    }

    const wAct = room.witchActions?.[room.dayCount]?.[myId];
    if (wAct) {
      panel.innerHTML = `<div class="status-box">🧪 Keputusan ramuanmu telah terkunci. Segera menuju pagi hari...</div>`;
      return;
    }

    const healAvail = !room.roleState?.witchHealUsed?.[myId];
    const poisonAvail = !room.roleState?.witchPoisonUsed?.[myId];
    const victims = room.witchContext?.victims || [];

    if (!healAvail || !victims.some((v) => v.id === witchHealTargetId)) {
      witchHealTargetId = null;
    }
    const aliveTargets = getAlivePlayers(room).filter((p) => p.id !== myId);
    if (!poisonAvail || !aliveTargets.some((t) => t.id === witchPoisonTargetId)) {
      witchPoisonTargetId = null;
    }

    panel.innerHTML = `
      <h3>🧪 Pondok Penyihir (Malam ke-${room.dayCount})</h3>
      <div class="witch-section">
        <strong>1. Ramuan Penyelamat (${healAvail ? "1x Tersedia" : "Habis"})</strong>
        ${victims.length > 0 ? `
          <p class="hint" style="margin:6px 0;">⚠️ Korban serangan mematikan malam ini: <strong>${victims.map((v) => esc(v.name)).join(", ")}</strong></p>
          ${healAvail ? `
            <p class="hint">Klik 1 korban jika ingin memakai Ramuan Hidup (klik lagi untuk batal):</p>
            <div class="target-grid">
              ${victims.map((v) => `
                <button type="button" class="target-btn ${witchHealTargetId === v.id ? "selected" : ""}" data-heal="${v.id}">
                  💚 Selamatkan ${esc(v.name)}
                </button>
              `).join("")}
            </div>
          ` : ""}
        ` : `<p class="hint" style="margin-top:6px;">✅ Tidak ada korban serangan malam ini.</p>`}
      </div>

      <div class="witch-section">
        <strong>2. Ramuan Racun (${poisonAvail ? "1x Tersedia" : "Habis"})</strong>
        ${poisonAvail ? `
          <p class="hint" style="margin-top:4px;">Opsional: Pilih 1 pemain untuk diracuni malam ini (klik lagi untuk batal pilih).</p>
          <div class="target-grid">
            ${aliveTargets.map((t) => `
              <button type="button" class="target-btn ${witchPoisonTargetId === t.id ? "selected" : ""}" data-poison="${t.id}">
                ☠️ ${esc(t.name)}
              </button>
            `).join("")}
          </div>
        ` : `<p class="hint" style="margin-top:4px;">Ramuan racunmu sudah habis.</p>`}
      </div>

      <button id="btn-confirm-witch" class="btn btn-primary btn-full">🧪 Selesai & Lanjut ke Pagi</button>
    `;

    panel.querySelectorAll("[data-heal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.heal;
        witchHealTargetId = witchHealTargetId === id ? null : id;
        panel.querySelectorAll("[data-heal]").forEach((b) => {
          b.classList.toggle("selected", b.dataset.heal === witchHealTargetId);
        });
      });
    });

    panel.querySelectorAll("[data-poison]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.poison;
        witchPoisonTargetId = witchPoisonTargetId === id ? null : id;
        panel.querySelectorAll("[data-poison]").forEach((b) => {
          b.classList.toggle("selected", b.dataset.poison === witchPoisonTargetId);
        });
      });
    });

    $("btn-confirm-witch").addEventListener("click", async () => {
      const healTarget = healAvail ? witchHealTargetId : null;
      const poisonTarget = poisonAvail ? witchPoisonTargetId : null;
      witchHealTargetId = null;
      witchPoisonTargetId = null;

      await set(ref(db, `rooms/${currentRoomCode}/witchActions/${room.dayCount}/${myId}`), {
        done: true,
        healTargetId: healTarget,
        poisonTargetId: poisonTarget
      });
    });
    return;
  }

  // --- FASE MALAM UTAMA (NIGHT) ---
  if (room.phase === "NIGHT") {
    const actions = room.nightActions?.[room.dayCount] || {};
    const myAction = actions[myId];

    // Jika diblokir oleh Manipulator atau Kutukan Cursed -> tidak bisa beraksi malam ini
    if (isNightActionBlocked(me, room)) {
      const byManip = isManipulatedOnNight(myId, room.dayCount, room.roleState);
      const blockTitle = byManip ? "🌀 Sedang Dimanipulasi!" : "💀 Terkena Kutukan Cursed!";
      const blockDesc = byManip
        ? "Kamu dimanipulasi sehingga tidak dapat melakukan aksi apa pun pada malam ini. Tekan tombol di bawah untuk tidur."
        : "Karena membunuh Cursed, kamu tidak bisa memakai kemampuanmu malam ini. Tekan tombol di bawah untuk tidur.";
      const blockBtn = byManip ? "😴 Tidur (Dimanipulasi)" : "😴 Tidur (Terkutuk)";

      if (myAction) {
        panel.innerHTML = `<div class="status-box status-box-dead">${byManip ? "🌀 Kamu sedang dimanipulasi" : "💀 Kamu sedang terkena kutukan Cursed"} dan tidak dapat melakukan aksi malam ini.</div>`;
        return;
      }
      panel.innerHTML = `
        <div class="text-center">
          <h3>${blockTitle}</h3>
          <p class="hint" style="margin-bottom:14px;">${blockDesc}</p>
          <button id="btn-night-sleep" class="btn btn-primary btn-full">${blockBtn}</button>
        </div>
      `;
      $("btn-night-sleep").addEventListener("click", async () => {
        await set(ref(db, `rooms/${currentRoomCode}/nightActions/${room.dayCount}/${myId}`), {
          role: me.role,
          type: "sleep"
        });
      });
      return;
    }

    // Witch bersiap dulu di fase NIGHT utama
    if (me.role === "witch") {
      if (myAction) {
        panel.innerHTML = `<div class="status-box">🧪 Kamu sudah bersiap. Menunggu seluruh warga selesai sebelum giliran ramuanmu dibuka...</div>`;
        return;
      }
      panel.innerHTML = `
        <div class="text-center">
          <h3>🧪 Pondok Penyihir</h3>
          <p class="hint" style="margin-bottom:14px;">Tekan tombol di bawah untuk bersiap. Setelah aksi malam utama selesai, kamu akan langsung mendapat kabar korban malam ini.</p>
          <button id="btn-witch-ready" class="btn btn-primary btn-full">🧪 Bersiap / Tunggu Kabar Malam</button>
        </div>
      `;
      $("btn-witch-ready").addEventListener("click", async () => {
        await set(ref(db, `rooms/${currentRoomCode}/nightActions/${room.dayCount}/${myId}`), {
          role: "witch",
          type: "sleep"
        });
      });
      return;
    }

    // Sentinel punya skill aktif 1x pakai
    if (me.role === "sentinel") {
      if (myAction) {
        const msg = myAction.type === "village_shield"
          ? "🛡️ Kamu mengaktifkan <strong>Perisai Satu Desa</strong> malam ini! Seluruh warga terlindungi dari serangan Werewolf."
          : "😴 Kamu memilih tidur malam ini dan menyimpan skill perisaimu.";
        panel.innerHTML = `<div class="status-box">${msg}</div>`;
        return;
      }

      const alreadyUsed = Boolean(room.roleState?.sentinelUsed?.[myId]);
      if (alreadyUsed) {
        panel.innerHTML = `
          <div class="text-center">
            <h3>🛡️ Sentinel (Skill Desa Sudah Terpakai)</h3>
            <p class="hint" style="margin-bottom:14px;">Kamu tetap kebal dari serangan Werewolf secara pasif (kecuali Psychopath/Demon). Tekan tombol di bawah untuk tidur.</p>
            <button id="btn-night-sleep" class="btn btn-primary btn-full">😴 Tidur / Tidak Melakukan Apapun</button>
          </div>
        `;
        $("btn-night-sleep").addEventListener("click", async () => {
          await set(ref(db, `rooms/${currentRoomCode}/nightActions/${room.dayCount}/${myId}`), {
            role: "sentinel",
            type: "sleep"
          });
        });
        return;
      }

      panel.innerHTML = `
        <div class="text-center">
          <h3>🛡️ Sentinel (Penjaga Benteng)</h3>
          <p class="hint" style="margin-bottom:14px;">Kamu bisa mengaktifkan <strong>Perisai Satu Desa (1x Pakai)</strong> untuk melindungi seluruh warga dari serangan Werewolf malam ini, atau tidur untuk menyimpannya.</p>
          <div class="action-btn-row">
            <button id="btn-sentinel-shield" class="btn btn-purple">🛡️ Lindungi Satu Desa (1x)</button>
            <button id="btn-night-sleep" class="btn btn-secondary">😴 Tidur / Simpan Skill</button>
          </div>
        </div>
      `;

      $("btn-sentinel-shield").addEventListener("click", async () => {
        await set(ref(db, `rooms/${currentRoomCode}/nightActions/${room.dayCount}/${myId}`), {
          role: "sentinel",
          type: "village_shield"
        });
      });

      $("btn-night-sleep").addEventListener("click", async () => {
        await set(ref(db, `rooms/${currentRoomCode}/nightActions/${room.dayCount}/${myId}`), {
          role: "sentinel",
          type: "sleep"
        });
      });
      return;
    }

    // Peran tanpa aksi malam aktif (termasuk Demon di malam ganjil & Ghost setelah skill terpakai) -> Tidur
    if (!hasActiveMainNightSkill(me, room)) {
      if (myAction) {
        panel.innerHTML = `<div class="status-box">😴 Kamu sudah tidur malam ini.</div>`;
        return;
      }

      const demonOddHint = me.role === "demon"
        ? "Malam ini adalah malam ganjil. Demon hanya bisa membunuh pada malam genap (Malam 2, 4, 6, ...)."
        : "Peranmu tidak memiliki aksi khusus malam ini. Tekan tombol di bawah untuk melanjutkan malam.";

      panel.innerHTML = `
        <div class="text-center">
          <h3>😴 Waktu Tidur</h3>
          <p class="hint" style="margin-bottom:14px;">${demonOddHint}</p>
          <button id="btn-night-sleep" class="btn btn-primary btn-full">😴 Tidur / Tidak Melakukan Apapun</button>
        </div>
      `;

      $("btn-night-sleep").addEventListener("click", async () => {
        await set(ref(db, `rooms/${currentRoomCode}/nightActions/${room.dayCount}/${myId}`), {
          role: me.role,
          type: "sleep"
        });
      });
      return;
    }

    // Peran dengan aksi target malam
    const wolfTallyHtml = isKillingWolfRole(me.role) ? buildWolfTallyHtml(room) : "";

    if (myAction) {
      let msg = myAction.type === "abstain"
        ? "✅ Kamu memilih <strong>Abstain</strong> malam ini."
        : `✅ Aksi malam terkunci pada <strong>${esc(room.players?.[myAction.targetId]?.name)}</strong>.`;

      if (isSeerCapable(me, room) && myAction.type === "target") {
        const log = room.seerLogs?.[myId]?.[`night_${room.dayCount}`];
        if (log) {
          msg += `<br/><br/>🔮 Hasil Terawangan: <strong>${esc(log.targetName)}</strong> adalah <strong>${log.result}</strong>!`;
        }
      }
      if (me.role === "wolf_seer" && myAction.type === "target") {
        const log = room.wolfSeerLogs?.[myId]?.[`night_${room.dayCount}`];
        if (log) {
          msg += `<br/><br/>🐺🔮 Hasil Pemeriksaan: <strong>${esc(log.targetName)}</strong> adalah <strong>${log.result}</strong>!`;
        }
      }
      panel.innerHTML = `<div class="status-box">${msg}</div>${wolfTallyHtml}`;
      return;
    }

    const alive = getAlivePlayers(room);
    let title = "";
    let hint = "";
    let targets = [];
    let disabledIds = new Set();
    let disabledReason = " (Malam Lalu)";

    if (isKillingWolfRole(me.role)) {
      title = "🐺 Pilih Mangsa Malam Ini";
      hint = "Pilih 1 warga untuk dibunuh bersama kawanan Werewolf (atau abstain).";
      targets = alive.filter((p) => ROLES[p.role]?.team !== "werewolf");
    } else if (me.role === "psychopath") {
      title = "🔪 Psychopath — Pilih Target Pembunuhan";
      hint = "Pilih 1 pemain untuk dibunuh malam ini (menembus pasif Sentinel).";
      targets = alive.filter((p) => p.id !== myId);
    } else if (me.role === "demon") {
      title = `😈 Demon — Buru Target (Malam Genap ke-${room.dayCount})`;
      hint = "Bunuh Sentinel/King sesuai misimu untuk mati dan langsung menang!";
      targets = alive.filter((p) => p.id !== myId);
    } else if (isSeerCapable(me, room)) {
      title = "🔮 Pilih Warga untuk Diterawang";
      hint = "Kamu akan langsung melihat apakah dia Werewolf atau Warga Biasa.";
      targets = alive.filter((p) => p.id !== myId);
    } else if (me.role === "wolf_seer") {
      title = "🐺🔮 Pilih Pemain untuk Diperiksa";
      hint = "Kamu akan mengetahui apakah pemain ini adalah Seer atau bukan.";
      targets = alive.filter((p) => ROLES[p.role]?.team !== "werewolf");
    } else if (me.role === "guardian") {
      title = "🛡️ Pilih Warga untuk Dilindungi";
      hint = "Warga ini akan selamat dari serangan Werewolf malam ini (tidak boleh orang yang sama 2 malam berturut-turut).";
      targets = alive;
      const lastProtected = room.roleState?.guardianLastTarget?.[myId];
      if (lastProtected) disabledIds.add(lastProtected);
    } else if (me.role === "manipulator") {
      title = "🌀 Manipulator — Blokir Aksi 1 Pemain";
      hint = "Target tidak bisa melakukan aksi pada 1 pagi setelah malam ini (voting/skill pagi) dan 1 malam berikutnya. Tidak bisa memilih orang yang sama kembali.";
      targets = alive.filter((p) => p.id !== myId);
      const history = room.roleState?.manipulatorHistory?.[myId] || [];
      history.forEach((id) => disabledIds.add(id));
      disabledReason = " (Sudah Dipilih)";
    } else if (me.role === "spellcaster") {
      title = "🤐 Pilih Warga untuk Dibisukan";
      hint = "Keesokan harinya pemain ini tidak boleh berbicara dan tidak bisa ikut voting.";
      targets = alive.filter((p) => p.id !== myId);
    } else if (me.role === "naughty_woman") {
      title = "💃 Naughty Woman — Datangi Rumah Warga";
      hint = "Kamu selamat jika rumahmu diserang saat sedang bertamu, tetapi mati jika mendatangi Werewolf atau rumah yang diserang Werewolf.";
      targets = alive.filter((p) => p.id !== myId);
    } else if (me.role === "ghost") {
      title = "👻 Ghost — Culik 1 Warga (1x Pakai)";
      hint = "Besok pagi akan muncul berita kematian palsu tentang warga ini, lalu keesokan paginya ia hidup kembali!";
      targets = alive.filter((p) => p.id !== myId);
    }

    if (!targets.some((t) => t.id === selectedTargetId && !disabledIds.has(t.id))) {
      selectedTargetId = null;
    }

    const wolfSummary = isKillingWolfRole(me.role)
      ? calculateVoteSummary(
          actions,
          alive.filter((p) => isKillingWolfRole(p.role) && !isNightActionBlocked(p, room)),
          room.players,
          false
        )
      : null;

    panel.innerHTML = `
      <h3>${title}</h3>
      <p class="hint">${hint}</p>
      ${wolfTallyHtml}
      <div class="target-grid">
        ${targets.map((t) => {
          const isDis = disabledIds.has(t.id);
          const wCount = wolfSummary?.counts?.[t.id] || 0;
          const countTag = wCount > 0 ? ` (${wCount} suara)` : "";
          return `
            <button type="button" class="target-btn ${selectedTargetId === t.id ? "selected" : ""}" data-target="${t.id}" ${isDis ? "disabled" : ""}>
              ${esc(t.name)}${t.id === myId ? " (Diri Sendiri)" : ""}${isDis ? disabledReason : ""}${countTag}
            </button>
          `;
        }).join("")}
      </div>
      <div class="action-btn-row">
        <button id="btn-night-confirm" class="btn btn-primary" ${selectedTargetId ? "" : "disabled"}>Konfirmasi</button>
        <button id="btn-night-abstain" class="btn btn-secondary">Abstain</button>
      </div>
    `;

    bindTargetButtons(panel, () => {
      $("btn-night-confirm").disabled = !selectedTargetId;
    });

    $("btn-night-confirm").addEventListener("click", async () => {
      if (!selectedTargetId) return;
      const targetId = selectedTargetId;
      selectedTargetId = null;

      await set(ref(db, `rooms/${currentRoomCode}/nightActions/${room.dayCount}/${myId}`), {
        role: me.role,
        type: "target",
        targetId
      });

      if (isSeerCapable(me, room)) {
        const targetPlayer = room.players?.[targetId];
        const tRole = targetPlayer?.role;
        const looksLikeWolf = tRole === "werewolf" || tRole === "wolf_seer" || tRole === "lycan";
        await set(ref(db, `rooms/${currentRoomCode}/seerLogs/${myId}/night_${room.dayCount}`), {
          night: room.dayCount,
          targetName: targetPlayer?.name || "-",
          result: looksLikeWolf ? "WEREWOLF 🐺" : "WARGA BIASA 👤"
        });
      }

      if (me.role === "wolf_seer") {
        const targetPlayer = room.players?.[targetId];
        const targetIsSeer = isSeerCapable(targetPlayer, room);
        await set(ref(db, `rooms/${currentRoomCode}/wolfSeerLogs/${myId}/night_${room.dayCount}`), {
          night: room.dayCount,
          targetName: targetPlayer?.name || "-",
          result: targetIsSeer ? "SEER 🔮" : "BUKAN SEER ❌"
        });
      }
    });

    $("btn-night-abstain").addEventListener("click", async () => {
      selectedTargetId = null;
      await set(ref(db, `rooms/${currentRoomCode}/nightActions/${room.dayCount}/${myId}`), {
        role: me.role,
        type: "abstain"
      });
    });
    return;
  }

  // --- FASE DISKUSI SIANG ---
  if (room.phase === "DAY_DISCUSSION") {
    const silencedId = room.roleState?.silencedPlayerId;
    const isManipToday = isManipulatedOnDay(myId, room.dayCount, room.roleState);

    let notices = "";
    if (silencedId === myId) {
      notices += `<div class="status-box status-box-dead" style="margin-top:12px;">🤐 Kamu dibisukan oleh Spellcaster hari ini! Dilarang berbicara dan kamu tidak bisa ikut voting nanti.</div>`;
    }
    if (isManipToday) {
      notices += `<div class="status-box status-box-dead" style="margin-top:12px;">🌀 Kamu sedang dimanipulasi! Hari ini kamu tidak bisa ikut voting/aksi pagi, dan malam nanti (Malam ke-${room.dayCount + 1}) kamu tidak bisa melakukan aksi malam.</div>`;
    }

    panel.innerHTML = `
      <div class="text-center">
        <h3>🗣️ Waktu Diskusi Tongkrongan</h3>
        <p class="hint">Saling berdiskusi, berikan alibi, dan temukan siapa yang mencurigakan sebelum waktu voting dibuka.</p>
        ${notices}
      </div>
    `;
    return;
  }

  // --- FASE VOTING SIANG ---
  if (room.phase === "DAY_VOTING") {
    const votes = room.dayVotes?.[room.dayCount] || {};
    const myVote = votes[myId];
    const alive = getAlivePlayers(room);
    const eligible = getEligibleDayVoters(room);
    const voteSummary = calculateVoteSummary(votes, eligible, room.players, true);
    const tallyHtml = buildTallyHtml("📊 Jumlah Voting Sementara", voteSummary);

    if (room.roleState?.silencedPlayerId === myId) {
      panel.innerHTML = `
        <div class="status-box status-box-dead">
          🤐 Kamu sedang dibisukan oleh Spellcaster hari ini! Kamu tidak bisa berbicara maupun ikut voting.
        </div>
        ${tallyHtml}
      `;
      return;
    }

    if (isManipulatedOnDay(myId, room.dayCount, room.roleState)) {
      panel.innerHTML = `
        <div class="status-box status-box-dead">
          🌀 Kamu sedang dimanipulasi hari ini! Kamu tidak dapat melakukan voting maupun aksi pagi (dan aksi malam nanti).
        </div>
        ${tallyHtml}
      `;
      return;
    }

    if (myVote) {
      const txt = myVote.type === "abstain"
        ? "✅ Kamu memilih <strong>Abstain</strong>. Menunggu warga lainnya..."
        : `✅ Suaramu masuk untuk mengeksekusi <strong>${esc(room.players?.[myVote.targetId]?.name)}</strong>${me.role === "mayor" ? " (2 Suara Mayor)" : ""}. Menunggu warga lainnya...`;
      panel.innerHTML = `<div class="status-box">${txt}</div>${tallyHtml}`;
      return;
    }

    if (!alive.some((t) => t.id === selectedTargetId)) selectedTargetId = null;

    const canUseKingDecree = me.role === "king" && !room.roleState?.kingUsed?.[myId];
    const mayorNote = me.role === "mayor" ? " (Suaramu bernilai 2)" : "";

    panel.innerHTML = `
      <h3>⚖️ Pilih Warga untuk Dieksekusi${mayorNote}</h3>
      <p class="hint">Pilih 1 tersangka atau klik Abstain jika belum yakin.</p>
      ${tallyHtml}
      <div class="target-grid">
        ${alive.map((t) => {
          const c = voteSummary.counts[t.id] || 0;
          const countTag = c > 0 ? ` (${c} suara)` : "";
          return `
            <button type="button" class="target-btn ${selectedTargetId === t.id ? "selected" : ""}" data-target="${t.id}">
              ${esc(t.name)}${t.id === myId ? " (Diri Sendiri)" : ""}${countTag}
            </button>
          `;
        }).join("")}
      </div>
      <div class="action-btn-row">
        <button id="btn-vote-confirm" class="btn btn-primary" ${selectedTargetId ? "" : "disabled"}>Kirim Suara</button>
        <button id="btn-vote-abstain" class="btn btn-secondary">Abstain</button>
      </div>
      ${canUseKingDecree ? `
        <button id="btn-king-decree" class="btn btn-warning btn-full" style="margin-top:10px;" ${selectedTargetId ? "" : "disabled"}>
          👑 Titah Raja: Blokir Semua Vote & Eksekusi Langsung (1x Pakai)
        </button>
      ` : ""}
    `;

    bindTargetButtons(panel, () => {
      $("btn-vote-confirm").disabled = !selectedTargetId;
      const kingBtn = $("btn-king-decree");
      if (kingBtn) kingBtn.disabled = !selectedTargetId;
    });

    $("btn-vote-confirm").addEventListener("click", async () => {
      if (!selectedTargetId) return;
      const targetId = selectedTargetId;
      selectedTargetId = null;
      await set(ref(db, `rooms/${currentRoomCode}/dayVotes/${room.dayCount}/${myId}`), {
        type: "target",
        targetId
      });
    });

    $("btn-vote-abstain").addEventListener("click", async () => {
      selectedTargetId = null;
      await set(ref(db, `rooms/${currentRoomCode}/dayVotes/${room.dayCount}/${myId}`), {
        type: "abstain"
      });
    });

    const kingBtn = $("btn-king-decree");
    if (kingBtn) {
      kingBtn.addEventListener("click", async () => {
        if (!selectedTargetId) return;
        const targetId = selectedTargetId;
        selectedTargetId = null;
        await set(ref(db, `rooms/${currentRoomCode}/kingAction`), {
          kingId: myId,
          targetId
        });
      });
    }
  }
}

function bindTargetButtons(container, onSelect) {
  container.querySelectorAll(".target-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedTargetId = btn.dataset.target;
      container.querySelectorAll(".target-btn").forEach((b) => {
        b.classList.toggle("selected", b.dataset.target === selectedTargetId);
      });
      onSelect();
    });
  });
}

function renderSpectatorPanel(room) {
  const active = getActivePlayers(room);
  const prepActions = room.prepActions?.[room.dayCount] || {};
  const actions = room.nightActions?.[room.dayCount] || {};
  const wActions = room.witchActions?.[room.dayCount] || {};
  const votes = room.dayVotes?.[room.dayCount] || {};
  const silencedId = room.roleState?.silencedPlayerId;

  const rows = active.map((p) => {
    const r = ROLES[p.role];
    let activity = "-";

    if (room.phase === "NIGHT_PREP" && p.alive && isPrepRoleForDay(p, room.dayCount, room.roleState)) {
      const pa = prepActions[p.id];
      if (!pa) activity = "⏳ Memilih...";
      else if (pa.type === "abstain") activity = "⏭️ Abstain";
      else if (pa.type === "swap_two") {
        activity = `🃏 ${(pa.targets || []).map((id) => esc(room.players?.[id]?.name)).join(" ↔ ")}`;
      } else {
        activity = `✨ ${esc(room.players?.[pa.targetId]?.name)}`;
      }
    } else if (room.phase === "NIGHT" && p.alive) {
      const a = actions[p.id];
      if (!a) activity = "⏳ Belum aksi";
      else if (a.type === "sleep") {
        if (isManipulatedOnNight(p.id, room.dayCount, room.roleState)) activity = "🌀 Dimanipulasi";
        else if (isCursedBlocked(p, room)) activity = "💀 Terkutuk";
        else if (p.role === "witch") activity = "🧪 Siap";
        else activity = "😴 Tidur";
      } else if (a.type === "abstain") activity = "⏭️ Abstain";
      else if (a.type === "village_shield") activity = "🛡️ Perisai Desa";
      else activity = `🎯 ${esc(room.players?.[a.targetId]?.name)}`;
    } else if (room.phase === "NIGHT_WITCH" && p.alive && p.role === "witch") {
      if (isNightActionBlocked(p, room)) activity = "🌀/💀 Diblokir";
      else {
        const wa = wActions[p.id];
        activity = wa ? "✅ Selesai meracik" : "🧪 Memilih ramuan...";
      }
    } else if (room.phase === "DAY_VOTING" && p.alive) {
      if (p.id === silencedId) {
        activity = "🤐 Dibisukan";
      } else if (isManipulatedOnDay(p.id, room.dayCount, room.roleState)) {
        activity = "🌀 Dimanipulasi";
      } else {
        const v = votes[p.id];
        if (!v) activity = "⏳ Belum vote";
        else if (v.type === "abstain") activity = "⏭️ Abstain";
        else activity = `🗳️ ${esc(room.players?.[v.targetId]?.name)}`;
      }
    }

    const statusIcon = p.abducted ? "👻 Diculik" : p.leftVillage ? "🧳" : p.alive ? "" : "💀";

    return `
      <div class="spec-row">
        <div>
          <strong>${esc(p.name)}</strong> ${p.isBot ? "🤖" : ""} ${statusIcon}<br/>
          <small class="hint">${r?.name || "-"}</small>
        </div>
        <span>${activity}</span>
      </div>
    `;
  }).join("");

  $("spectator-content").innerHTML = rows;
}

function renderGamePlayerList(room) {
  const players = getPlayersArray(room);
  const votes = room.dayVotes?.[room.dayCount] || {};
  const silencedId = room.roleState?.silencedPlayerId;

  $("game-players-list").innerHTML = players.map((p) => {
    const badges = [];
    if (p.isSpectator) {
      badges.push(`<span class="badge badge-spec">👁️ Spectator</span>`);
    } else if (p.leftVillage) {
      badges.push(`<span class="badge badge-info">🧳 Pergi</span>`);
    } else {
      badges.push(p.alive ? `<span class="badge badge-alive">Hidup</span>` : `<span class="badge badge-dead">💀 Mati</span>`);
      if (p.alive && p.id === silencedId && (room.phase === "DAY_DISCUSSION" || room.phase === "DAY_VOTING")) {
        badges.push(`<span class="badge badge-silenced">🤐 Dibisukan</span>`);
      }
      if (room.phase === "DAY_VOTING" && p.alive && p.id !== silencedId && !isManipulatedOnDay(p.id, room.dayCount, room.roleState) && votes[p.id]) {
        badges.push(`<span class="badge badge-info">Sudah Vote</span>`);
      }
    }

    return `
      <li class="player-item ${!p.isSpectator && !p.alive ? "is-dead" : ""}">
        <div class="player-name-wrap">
          <strong>${esc(p.name)}</strong>
          ${p.isBot ? `<span class="badge badge-info">🤖</span>` : ""}
          ${p.id === myId ? `<span class="badge">Kamu</span>` : ""}
        </div>
        <div class="player-name-wrap">${badges.join("")}</div>
      </li>
    `;
  }).join("");
}

// ==========================================
// 12. MESIN LOGIKA GAME (DIJALANKAN HOST)
// ==========================================
function ensureHostTimerRunning() {
  if (hostTimerInterval) return;
  hostTimerInterval = setInterval(async () => {
    if (!currentRoom || currentRoom.hostId !== myId || isTransitioning || isTimerTicking) return;
    if (currentRoom.timer?.paused) return;

    isTimerTicking = true;
    try {
      const aa = currentRoom.autoAdvance;
      if (aa?.active && aa.phase === currentRoom.phase && aa.dayCount === currentRoom.dayCount) {
        const nextAa = Math.max(0, Number(aa.remaining || 0) - 1);
        if (nextAa <= 0) {
          await advanceCurrentPhase();
        } else {
          await update(ref(db, `rooms/${currentRoomCode}/autoAdvance`), { remaining: nextAa });
        }
        return;
      }

      if (currentRoom.settings?.mode !== "timer") return;
      if (!["NIGHT_PREP", "NIGHT", "NIGHT_WITCH", "DAY_DISCUSSION", "DAY_VOTING"].includes(currentRoom.phase)) return;

      const curRem = Number(currentRoom.timer?.remaining || 0);
      if (curRem > 0) {
        const nextRem = curRem - 1;
        await update(ref(db, `rooms/${currentRoomCode}/timer`), { remaining: nextRem });
        if (nextRem <= 0) {
          tryAdvanceOnTimeout();
        }
      } else {
        tryAdvanceOnTimeout();
      }
    } finally {
      isTimerTicking = false;
    }
  }, 1000);
}

function stopHostTimer() {
  if (hostTimerInterval) {
    clearInterval(hostTimerInterval);
    hostTimerInterval = null;
  }
}

function tryAdvanceOnTimeout() {
  if (!currentRoom || isTransitioning) return;
  if (currentRoom.phase === "NIGHT_PREP") {
    const prepActions = currentRoom.prepActions?.[currentRoom.dayCount] || {};
    const missingMandatory = getAlivePlayers(currentRoom).filter(
      (p) => isMandatoryPrepRole(p, currentRoom.dayCount) && !prepActions[p.id]
    );
    if (missingMandatory.length > 0) return;
  }
  advanceCurrentPhase();
}

function startAutoAdvanceCountdown(phase, dayCount, seconds = 5) {
  const key = `${phase}_${dayCount}`;
  if (autoAdvanceStartedKey === key) return;
  autoAdvanceStartedKey = key;

  update(ref(db, `rooms/${currentRoomCode}`), {
    autoAdvance: {
      active: true,
      phase,
      dayCount,
      remaining: seconds
    }
  });
}

function checkHostAutoTriggers(room) {
  if (isTransitioning) return;

  if (room.phase === "HUNTER_SHOT" && room.hunterAction?.targetId) {
    resolveHunterShot(room.hunterAction.targetId);
    return;
  }

  if (room.phase === "DAY_VOTING" && room.kingAction?.targetId) {
    executeKingDecree(room.kingAction.kingId, room.kingAction.targetId);
    return;
  }

  const aa = room.autoAdvance;
  const alreadyCounting = Boolean(aa?.active && aa.phase === room.phase && aa.dayCount === room.dayCount);

  if (room.phase === "NIGHT_PREP") {
    const prepActors = getPrepActorsFor(room.players, room.dayCount, room.roleState);
    const prepActions = room.prepActions?.[room.dayCount] || {};
    if (prepActors.length === 0) {
      resolvePrepPhase();
    } else if (prepActors.every((p) => Boolean(prepActions[p.id]))) {
      if (!alreadyCounting) startAutoAdvanceCountdown("NIGHT_PREP", room.dayCount, 5);
    }
    return;
  }

  if (room.phase === "NIGHT") {
    const alive = getAlivePlayers(room);
    const actions = room.nightActions?.[room.dayCount] || {};
    if (alive.length > 0 && alive.every((p) => Boolean(actions[p.id]))) {
      if (!alreadyCounting) startAutoAdvanceCountdown("NIGHT", room.dayCount, 5);
    }
    return;
  }

  if (room.phase === "NIGHT_WITCH") {
    const aliveWitches = getAlivePlayers(room).filter((p) => p.role === "witch" && !isNightActionBlocked(p, room));
    const wActions = room.witchActions?.[room.dayCount] || {};
    if (aliveWitches.length === 0) {
      finalizeNightAfterWitch();
    } else if (aliveWitches.every((w) => Boolean(wActions[w.id]))) {
      if (!alreadyCounting) startAutoAdvanceCountdown("NIGHT_WITCH", room.dayCount, 5);
    }
    return;
  }

  if (room.settings?.mode === "timer" && room.phase === "DAY_VOTING") {
    const eligible = getEligibleDayVoters(room);
    const votes = room.dayVotes?.[room.dayCount] || {};
    if (eligible.length > 0 && eligible.every((p) => Boolean(votes[p.id]))) {
      resolveVoting();
    }
  }
}

function handleHostSkipClick() {
  if (!currentRoom || currentRoom.hostId !== myId || isTransitioning) return;
  const room = currentRoom;
  const day = room.dayCount;

  if (room.phase === "NIGHT_PREP") {
    const prepActions = room.prepActions?.[day] || {};
    const pending = getPrepActorsFor(room.players, day, room.roleState).filter((p) => !prepActions[p.id]);
    if (pending.length > 0) {
      showHostSkipWarning(
        `⚠️ Tidak bisa melewati awal malam! Masih ada ${pending.length} pemain peran awal yang belum memilih.`
      );
      return;
    }
  } else if (room.phase === "NIGHT") {
    const actions = room.nightActions?.[day] || {};
    const pending = getAlivePlayers(room).filter((p) => !actions[p.id]);
    if (pending.length > 0) {
      showHostSkipWarning(
        `⚠️ Tidak bisa melewati fase malam! Masih ada ${pending.length} pemain yang belum melakukan aksi.`
      );
      return;
    }
  } else if (room.phase === "NIGHT_WITCH") {
    const wActions = room.witchActions?.[day] || {};
    const pendingW = getAlivePlayers(room).filter((p) => p.role === "witch" && !isNightActionBlocked(p, room) && !wActions[p.id]);
    if (pendingW.length > 0) {
      showHostSkipWarning(`⚠️ Tidak bisa melewati fase! Menunggu Penyihir selesai meracik ramuan.`);
      return;
    }
  } else if (room.phase === "DAY_VOTING") {
    const votes = room.dayVotes?.[day] || {};
    const pending = getEligibleDayVoters(room).filter((p) => !votes[p.id]);
    if (pending.length > 0) {
      showHostSkipWarning(
        `⚠️ Tidak bisa melewati fase voting! Masih ada ${pending.length} pemain yang belum voting: ${pending.map((p) => p.name).join(", ")}.`
      );
      return;
    }
  } else if (room.phase === "HUNTER_SHOT") {
    if (!room.hunterAction?.targetId) {
      const hName = room.players?.[room.hunterPending?.hunterId]?.name || "Hunter";
      showHostSkipWarning(`⚠️ Tidak bisa melewati fase! Menunggu ${hName} (Hunter) memilih target tembakan.`);
      return;
    }
  }

  showHostSkipWarning("");
  advanceCurrentPhase();
}

async function advanceCurrentPhase() {
  if (!currentRoom || isTransitioning) return;
  if (currentRoom.phase === "NIGHT_PREP") {
    await resolvePrepPhase();
  } else if (currentRoom.phase === "NIGHT") {
    await transitionFromMainNight();
  } else if (currentRoom.phase === "NIGHT_WITCH") {
    await finalizeNightAfterWitch();
  } else if (currentRoom.phase === "DAY_DISCUSSION") {
    await startVotingPhase();
  } else if (currentRoom.phase === "DAY_VOTING") {
    await resolveVoting();
  } else if (currentRoom.phase === "HUNTER_SHOT") {
    await resolveHunterShot(null);
  }
}

// ==========================================
// 13. RESOLUSI SUB-FASE AWAL MALAM (NIGHT_PREP)
// ==========================================
async function resolvePrepPhase() {
  if (isTransitioning || !currentRoom) return;
  isTransitioning = true;

  try {
    const room = currentRoom;
    const day = room.dayCount;
    const players = JSON.parse(JSON.stringify(room.players || {}));
    const roleState = JSON.parse(JSON.stringify(room.roleState || {}));
    const prepActions = room.prepActions?.[day] || {};
    const actors = getPrepActorsFor(players, day, roleState);

    roleState.loversPairs = roleState.loversPairs || [];
    roleState.orphanParents = roleState.orphanParents || {};
    roleState.pranksterUsed = roleState.pranksterUsed || {};
    roleState.toughGuyLives = roleState.toughGuyLives || {};
    roleState.roleNotif = roleState.roleNotif || {};

    // 1. Lovers (Malam 1)
    actors.filter((p) => p.role === "lovers").forEach((l) => {
      const act = prepActions[l.id];
      if (act && act.type === "target" && act.targetId && act.targetId !== l.id && players[act.targetId]) {
        roleState.loversPairs.push([l.id, act.targetId]);
      }
    });

    // 2. Orphan (Malam 1)
    actors.filter((p) => p.role === "orphan").forEach((o) => {
      const act = prepActions[o.id];
      if (act && act.type === "target" && act.targetId && act.targetId !== o.id && players[act.targetId]) {
        roleState.orphanParents[o.id] = act.targetId;
      }
    });

    // 3. Magician (Malam 1: salin peran target)
    actors.filter((p) => p.role === "magician").forEach((m) => {
      const act = prepActions[m.id];
      if (act && act.type === "target" && act.targetId && players[act.targetId]) {
        const copiedRole = players[act.targetId].role;
        players[m.id].role = copiedRole;
        if (copiedRole === "tough_guy") roleState.toughGuyLives[m.id] = 2;
        roleState.roleNotif[m.id] = `Kamu berhasil menyalin peran ${ROLES[copiedRole]?.name || copiedRole}!`;
      }
    });

    // 4. Thief (Malam 1: tukar kartu dengan target, target jadi Villager)
    actors.filter((p) => p.role === "thief").forEach((t) => {
      const act = prepActions[t.id];
      if (act && act.type === "target" && act.targetId && players[act.targetId]) {
        const targetId = act.targetId;
        const stolenRole = players[targetId].role;
        players[t.id].role = stolenRole;
        players[targetId].role = "villager";

        if (stolenRole === "tough_guy") {
          roleState.toughGuyLives[t.id] = roleState.toughGuyLives[targetId] ?? 2;
          delete roleState.toughGuyLives[targetId];
        }
        roleState.roleNotif[t.id] = `Kamu menukar kartumu dan kini menjadi ${ROLES[stolenRole]?.name || stolenRole}!`;
        roleState.roleNotif[targetId] = `Kartumu ditukar oleh Thief! Kamu kini menjadi Villager (Warga Biasa).`;
      }
    });

    // 5. Prankster (Malam 1 atau 2: tukar kartu 2 pemain lain)
    actors.filter((p) => p.role === "prankster").forEach((pr) => {
      const act = prepActions[pr.id];
      if (act && act.type === "swap_two" && Array.isArray(act.targets) && act.targets.length === 2) {
        const [aId, bId] = act.targets;
        if (aId !== pr.id && bId !== pr.id && players[aId] && players[bId]) {
          const roleA = players[aId].role;
          const roleB = players[bId].role;
          players[aId].role = roleB;
          players[bId].role = roleA;
          roleState.pranksterUsed[pr.id] = true;

          const livesA = roleState.toughGuyLives[aId];
          const livesB = roleState.toughGuyLives[bId];
          if (livesA !== undefined) {
            roleState.toughGuyLives[bId] = livesA;
            delete roleState.toughGuyLives[aId];
          }
          if (livesB !== undefined) {
            roleState.toughGuyLives[aId] = livesB;
            if (livesA === undefined) delete roleState.toughGuyLives[bId];
          }

          roleState.roleNotif[aId] = `Kartumu ditukar oleh Prankster! Peran barumu kini: ${ROLES[roleB]?.name || roleB}.`;
          roleState.roleNotif[bId] = `Kartumu ditukar oleh Prankster! Peran barumu kini: ${ROLES[roleA]?.name || roleA}.`;
        }
      }
    });

    // Sinkronkan target misi Demon setelah semua penukaran kartu selesai
    const allActive = Object.values(players).filter((p) => !p.isSpectator);
    const hasSentinelNow = allActive.some((p) => p.role === "sentinel");
    const hasKingNow = allActive.some((p) => p.role === "king");
    roleState.demonMission = {
      hasSentinel: Boolean(roleState.demonMission?.hasSentinel || hasSentinelNow),
      hasKing: Boolean(roleState.demonMission?.hasKing || hasKingNow)
    };

    const nightTime = Number(room.settings?.nightTime || 45);
    botActionScheduledKey = "";
    autoAdvanceStartedKey = "";

    await update(ref(db, `rooms/${currentRoomCode}`), {
      players,
      roleState,
      autoAdvance: null,
      phase: "NIGHT",
      timer: { remaining: nightTime, paused: false }
    });
  } finally {
    isTransitioning = false;
  }
}

// ==========================================
// 14. RESOLUSI KEMATIAN BERANTAI & MENANG
// ==========================================
function processDeathsAndEffects(
  playersObj,
  roleStateObj,
  initialDeathList,
  causeById = {},
  isMurder = false,
  dayCount = 1,
  isNightPhase = false
) {
  const notes = [];
  const deadHunters = [];
  const processedDead = new Set();
  const queue = [...initialDeathList];

  while (queue.length > 0) {
    const victimId = queue.shift();
    if (!victimId || processedDead.has(victimId)) continue;
    const victim = playersObj[victimId];
    if (!victim || !victim.alive) continue;

    victim.alive = false;
    processedDead.add(victimId);

    const cause = causeById[victimId] || "tewas";
    notes.push(`${victim.name} ${cause}!`);

    // Hunter hanya bisa menembak jika tidak sedang diblokir oleh Manipulator pada fase tersebut
    if (victim.role === "hunter") {
      const blockedNow = isNightPhase
        ? isManipulatedOnNight(victimId, dayCount, roleStateObj)
        : isManipulatedOnDay(victimId, dayCount, roleStateObj);
      if (!blockedNow) {
        deadHunters.push(victimId);
      }
    }

    // Cek Efek Lovers
    const pairs = roleStateObj.loversPairs || [];
    pairs.forEach((pair) => {
      if (Array.isArray(pair) && pair.includes(victimId)) {
        const partnerId = pair.find((id) => id !== victimId);
        if (partnerId && playersObj[partnerId]?.alive && !processedDead.has(partnerId)) {
          causeById[partnerId] = `ikut mati karena patah hati menyusul pasangannya (${victim.name})`;
          queue.push(partnerId);
        }
      }
    });
  }

  // Cek Perubahan Orphan -> Psychopath (HANYA jika orang tua mati dibunuh, bukan divoting)
  if (isMurder && roleStateObj.orphanParents) {
    Object.entries(roleStateObj.orphanParents).forEach(([orphanId, parentId]) => {
      const orphan = playersObj[orphanId];
      if (orphan && orphan.alive && orphan.role === "orphan" && processedDead.has(parentId)) {
        orphan.role = "psychopath";
        orphan.wasOrphan = true;
        roleStateObj.roleNotif = roleStateObj.roleNotif || {};
        roleStateObj.roleNotif[orphanId] = `Orang tuamu (${playersObj[parentId]?.name}) dibunuh! Kamu kini berubah menjadi Psychopath (Tim Sendiri)!`;
      }
    });
  }

  // Cek Pewarisan Apprentice Seer jika tidak ada Seer hidup tersisa
  const remainingSeers = Object.values(playersObj).filter(
    (p) => !p.isSpectator && (p.alive || p.abducted) && p.role === "seer"
  );
  if (remainingSeers.length === 0) {
    Object.values(playersObj).forEach((p) => {
      if (!p.isSpectator && p.alive && p.role === "apprentice_seer") {
        roleStateObj.apprenticeAwakened = roleStateObj.apprenticeAwakened || {};
        roleStateObj.apprenticeAwakened[p.id] = true;
      }
    });
  }

  return { notes, deadHunters };
}

function checkAwakeningAndWin(playersObj, roleStateObj = {}) {
  const inGame = Object.values(playersObj).filter((p) => !p.isSpectator && (p.alive || p.abducted));
  const aliveOnly = Object.values(playersObj).filter((p) => !p.isSpectator && p.alive);

  let killingWolves = inGame.filter((p) => isKillingWolfRole(p.role));
  const extraNotices = [];

  if (killingWolves.length === 0) {
    const aliveTraitors = aliveOnly.filter((p) => p.role === "traitor");
    if (aliveTraitors.length > 0) {
      aliveTraitors.forEach((t) => {
        playersObj[t.id].role = "werewolf";
        playersObj[t.id].wasTraitor = true;
      });
      extraNotices.push("⚡ PENGKHIANAT BANGKIT! Semua Werewolf telah mati, namun seorang Traitor mengambil alih kutukan dan menjadi Werewolf baru!");
      killingWolves = Object.values(playersObj).filter(
        (p) => !p.isSpectator && (p.alive || p.abducted) && isKillingWolfRole(p.role)
      );
    } else {
      const aliveWolfSeers = aliveOnly.filter((p) => p.role === "wolf_seer");
      if (aliveWolfSeers.length > 0) {
        aliveWolfSeers.forEach((ws) => {
          playersObj[ws.id].role = "werewolf";
          playersObj[ws.id].wasWolfSeer = true;
        });
        extraNotices.push("🐺 Wolf Seer kini mengambil alih peran pemburu utama kawanan Werewolf!");
        killingWolves = Object.values(playersObj).filter(
          (p) => !p.isSpectator && (p.alive || p.abducted) && isKillingWolfRole(p.role)
        );
      }
    }
  }

  const updatedInGame = Object.values(playersObj).filter((p) => !p.isSpectator && (p.alive || p.abducted));
  const allWolfTeam = updatedInGame.filter((p) => ROLES[p.role]?.team === "werewolf");
  const psychopaths = updatedInGame.filter((p) => p.role === "psychopath");
  const demons = updatedInGame.filter((p) => p.role === "demon");
  const wargaTeam = updatedInGame.filter((p) => ROLES[p.role]?.team === "warga");

  // 1. Semua pemain tewas bersamaan
  if (updatedInGame.length === 0) {
    return {
      winner: {
        team: "solo",
        title: "💀 SERI! TIDAK ADA YANG SELAMAT",
        desc: "Seluruh warga desa dan musuh tewas bersamaan!"
      },
      extraNotices
    };
  }

  // 2. Tim Warga menang jika tidak ada lagi ancaman Werewolf pembunuh, Psychopath, maupun Demon
  if (killingWolves.length === 0 && psychopaths.length === 0 && demons.length === 0) {
    return {
      winner: {
        team: "warga",
        title: "🎉 TIM WARGA MENANG!",
        desc: "Seluruh ancaman Werewolf dan Solo berhasil disingkirkan. Desa kembali damai!"
      },
      extraNotices
    };
  }

  // 3. Psychopath menang sendiri
  if (killingWolves.length === 0 && demons.length === 0 && psychopaths.length === 1) {
    if (updatedInGame.length === 1) {
      return {
        winner: {
          team: "solo",
          title: "🔪 PSYCHOPATH MENANG SENDIRI!",
          desc: `${psychopaths[0].name} berhasil membantai seluruh desa dan menjadi satu-satunya yang bertahan hidup!`
        },
        extraNotices
      };
    }
    if (updatedInGame.length === 2) {
      const other = updatedInGame.find((p) => p.id !== psychopaths[0].id);
      const canStopPsy = other.role === "mayor" || (other.role === "king" && !roleStateObj.kingUsed?.[other.id]);
      if (!canStopPsy) {
        return {
          winner: {
            team: "solo",
            title: "🔪 PSYCHOPATH MENANG SENDIRI!",
            desc: `${psychopaths[0].name} menguasai desa! Tidak ada lagi yang sanggup menghentikannya.`
          },
          extraNotices
        };
      }
    }
  }

  // 4. Demon menang cadangan jika menjadi satu-satunya pemain terakhir yang bertahan
  if (killingWolves.length === 0 && psychopaths.length === 0 && demons.length === 1 && updatedInGame.length === 1) {
    return {
      winner: {
        team: "solo",
        title: "😈 DEMON MENANG!",
        desc: `${demons[0].name} menjadi satu-satunya yang bertahan hidup di desa!`
      },
      extraNotices
    };
  }

  // 5. Tim Werewolf menang
  if (psychopaths.length === 0 && demons.length === 0 && killingWolves.length > 0 && allWolfTeam.length >= wargaTeam.length) {
    return {
      winner: {
        team: "werewolf",
        title: "🐺 TIM WEREWOLF MENANG!",
        desc: "Kawanan Werewolf telah menguasai desa. Warga tidak berdaya lagi."
      },
      extraNotices
    };
  }

  return { winner: null, extraNotices };
}

// ==========================================
// 15. TRANSISI FASE MALAM -> WITCH -> PAGI
// ==========================================
async function transitionFromMainNight() {
  if (isTransitioning || !currentRoom) return;
  isTransitioning = true;

  try {
    const room = currentRoom;
    const day = room.dayCount;
    const players = JSON.parse(JSON.stringify(room.players || {}));
    const roleState = JSON.parse(JSON.stringify(room.roleState || {}));
    const actions = room.nightActions?.[day] || {};
    const alive = Object.values(players).filter((p) => !p.isSpectator && p.alive);

    roleState.guardianLastTarget = roleState.guardianLastTarget || {};
    roleState.sentinelUsed = roleState.sentinelUsed || {};
    roleState.ghostUsed = roleState.ghostUsed || {};
    roleState.cursedBlocked = roleState.cursedBlocked || {};
    roleState.manipulatorHistory = roleState.manipulatorHistory || {};
    roleState.manipulatedEffects = roleState.manipulatedEffects || {};
    roleState.toughGuyLives = roleState.toughGuyLives || {};
    roleState.toughGuyNotif = roleState.toughGuyNotif || {};

    const wasBlockedTonight = (p) =>
      isManipulatedOnNight(p.id, day, roleState) || Boolean(roleState.cursedBlocked[p.id]);

    // 1. Spellcaster
    let newSilencedId = null;
    alive.filter((p) => p.role === "spellcaster" && !isManipulatedOnNight(p.id, day, roleState)).forEach((sc) => {
      const act = actions[sc.id];
      if (act && act.type === "target" && act.targetId && players[act.targetId]?.alive) {
        newSilencedId = act.targetId;
      }
    });
    roleState.silencedPlayerId = newSilencedId;

    // 2. Manipulator (blokir target pada Pagi ke-N & Malam ke-(N+1), catat riwayat agar tidak bisa pilih ulang)
    const newManipulations = [];
    alive.filter((p) => p.role === "manipulator" && !isManipulatedOnNight(p.id, day, roleState)).forEach((mp) => {
      const act = actions[mp.id];
      if (act && act.type === "target" && act.targetId && players[act.targetId]?.alive) {
        const hist = roleState.manipulatorHistory[mp.id] || [];
        if (!hist.includes(act.targetId)) {
          hist.push(act.targetId);
          roleState.manipulatorHistory[mp.id] = hist;
          newManipulations.push(act.targetId);
        }
      }
    });

    // 3. Ghost (Penculikan 1x pakai)
    let abductedThisNightId = null;
    alive.filter((p) => p.role === "ghost" && !isManipulatedOnNight(p.id, day, roleState)).forEach((gh) => {
      const act = actions[gh.id];
      if (
        act &&
        act.type === "target" &&
        act.targetId &&
        !roleState.ghostUsed[gh.id] &&
        players[act.targetId]?.alive
      ) {
        abductedThisNightId = act.targetId;
        roleState.ghostUsed[gh.id] = true;
      }
    });

    // 4. Naughty Woman (catat siapa bertamu ke rumah siapa)
    const nwVisits = {};
    alive.filter((p) => p.role === "naughty_woman" && !isManipulatedOnNight(p.id, day, roleState)).forEach((nw) => {
      const act = actions[nw.id];
      if (act && act.type === "target" && act.targetId && players[act.targetId]?.alive) {
        nwVisits[nw.id] = act.targetId;
      }
    });

    // 5. Perlindungan Guardian & Perisai Desa Sentinel
    const protectedIds = new Set();
    let villageShieldActive = false;

    alive.filter((p) => p.role === "guardian" && !isManipulatedOnNight(p.id, day, roleState)).forEach((g) => {
      const act = actions[g.id];
      if (act && act.type === "target" && act.targetId) {
        protectedIds.add(act.targetId);
        roleState.guardianLastTarget[g.id] = act.targetId;
      } else {
        roleState.guardianLastTarget[g.id] = null;
      }
    });

    alive.filter((p) => p.role === "sentinel" && !isManipulatedOnNight(p.id, day, roleState)).forEach((s) => {
      const act = actions[s.id];
      if (act && act.type === "village_shield" && !roleState.sentinelUsed[s.id]) {
        villageShieldActive = true;
        roleState.sentinelUsed[s.id] = true;
      }
    });

    // Kumpulkan daftar calon korban malam ini (sebelum Witch)
    const tentativeVictims = [];
    const addTentativeVictim = (targetId, killerType, killerIds, cause) => {
      const target = players[targetId];
      if (!target || !target.alive) return;
      if (targetId === abductedThisNightId) return;

      if (target.role === "naughty_woman" && nwVisits[targetId] && killerType !== "werewolf_visit" && killerType !== "werewolf_collateral") {
        return;
      }

      if (target.role === "tough_guy") {
        const curLives = roleState.toughGuyLives[target.id] ?? 2;
        if (curLives > 1) {
          roleState.toughGuyLives[target.id] = curLives - 1;
          roleState.toughGuyNotif[target.id] = day;
          return;
        }
      }

      if (!tentativeVictims.some((v) => v.id === targetId)) {
        tentativeVictims.push({
          id: targetId,
          name: target.name,
          killerType,
          killerIds,
          cause
        });
      }
    };

    // 6. Serangan Werewolf
    const wolfCounts = {};
    const participatingWolves = [];
    alive.filter((p) => isKillingWolfRole(p.role) && !wasBlockedTonight(p)).forEach((w) => {
      const act = actions[w.id];
      if (act && act.type === "target" && act.targetId) {
        wolfCounts[act.targetId] = (wolfCounts[act.targetId] || 0) + 1;
        participatingWolves.push(w.id);
      }
    });

    let wolfTargetId = null;
    const entries = Object.entries(wolfCounts);
    if (entries.length > 0) {
      const maxC = Math.max(...entries.map(([, c]) => c));
      const tied = entries.filter(([, c]) => c === maxC).map(([id]) => id);
      wolfTargetId = pickRandom(tied);
    }

    const wolfAttackBlocked =
      !wolfTargetId ||
      wolfTargetId === abductedThisNightId ||
      villageShieldActive ||
      protectedIds.has(wolfTargetId);

    if (wolfTargetId && !wolfAttackBlocked && players[wolfTargetId]?.alive) {
      const target = players[wolfTargetId];
      const passiveImmune = target.role === "sentinel";
      if (!passiveImmune) {
        addTentativeVictim(
          wolfTargetId,
          "werewolf",
          participatingWolves,
          "ditemukan tewas diserang Werewolf tadi malam"
        );
      }
    }

    // Cek Naughty Woman: mati jika bertamu ke rumah Werewolf/Wolf Seer ATAU ke rumah yang sedang diserang Werewolf
    Object.entries(nwVisits).forEach(([nwId, hostId]) => {
      if (nwId === abductedThisNightId) return;
      const hostPlayer = players[hostId];
      if (!hostPlayer) return;
      if (isKillingWolfRole(hostPlayer.role) || hostPlayer.role === "wolf_seer") {
        addTentativeVictim(
          nwId,
          "werewolf_visit",
          [hostId],
          "ditemukan tewas karena bertamu ke rumah Werewolf tadi malam"
        );
      } else if (wolfTargetId === hostId && !wolfAttackBlocked) {
        addTentativeVictim(
          nwId,
          "werewolf_collateral",
          participatingWolves,
          "ikut tewas saat Werewolf menyerang rumah yang sedang ia kunjungi"
        );
      }
    });

    // 7. Serangan Psychopath (menembus pasif Sentinel)
    alive.filter((p) => p.role === "psychopath" && !wasBlockedTonight(p)).forEach((psy) => {
      const act = actions[psy.id];
      if (act && act.type === "target" && act.targetId && players[act.targetId]?.alive) {
        addTentativeVictim(
          act.targetId,
          "psychopath",
          [psy.id],
          "ditemukan tewas dibunuh secara brutal oleh Psychopath tadi malam"
        );
      }
    });

    // 8. Serangan Demon (Hanya Malam Genap, menembus pasif Sentinel)
    if (day % 2 === 0) {
      alive.filter((p) => p.role === "demon" && !wasBlockedTonight(p)).forEach((dem) => {
        const act = actions[dem.id];
        if (act && act.type === "target" && act.targetId && players[act.targetId]?.alive) {
          addTentativeVictim(
            act.targetId,
            "demon",
            [dem.id],
            "ditemukan tewas secara misterius diserang Demon tadi malam"
          );
        }
      });
    }

    // 9. Bersihkan kutukan Cursed yang sudah dijalani malam ini
    alive.forEach((p) => {
      if (!roleState.cursedBlocked[p.id]) return;
      if (isKillingWolfRole(p.role) || p.role === "psychopath" || (p.role === "demon" && day % 2 === 0)) {
        delete roleState.cursedBlocked[p.id];
      }
    });

    // 10. Cek Witch aktif yang tidak diblokir (Cursed / Manipulator) & masih punya ramuan
    const activeWitches = alive.filter((p) => {
      if (p.role !== "witch") return false;
      if (isManipulatedOnNight(p.id, day, roleState)) return false;
      if (roleState.cursedBlocked[p.id]) {
        delete roleState.cursedBlocked[p.id];
        return false;
      }
      const healLeft = !roleState.witchHealUsed?.[p.id];
      const poisonLeft = !roleState.witchPoisonUsed?.[p.id];
      return healLeft || poisonLeft;
    });

    if (activeWitches.length > 0) {
      const nightTime = Number(room.settings?.nightTime || 45);
      botActionScheduledKey = "";
      autoAdvanceStartedKey = "";
      await update(ref(db, `rooms/${currentRoomCode}`), {
        roleState,
        autoAdvance: null,
        witchContext: {
          victims: tentativeVictims,
          abductedThisNightId,
          newManipulations
        },
        phase: "NIGHT_WITCH",
        timer: { remaining: nightTime, paused: false }
      });
      return;
    }

    await commitMorningResolution(players, roleState, tentativeVictims, [], abductedThisNightId, newManipulations);
  } finally {
    isTransitioning = false;
  }
}

async function finalizeNightAfterWitch() {
  if (isTransitioning || !currentRoom) return;
  isTransitioning = true;

  try {
    const room = currentRoom;
    const day = room.dayCount;
    const players = JSON.parse(JSON.stringify(room.players || {}));
    const roleState = JSON.parse(JSON.stringify(room.roleState || {}));
    const wActions = room.witchActions?.[day] || {};
    const aliveWitches = Object.values(players).filter(
      (p) => !p.isSpectator && p.alive && p.role === "witch" && !isManipulatedOnNight(p.id, day, roleState)
    );

    let victims = JSON.parse(JSON.stringify(room.witchContext?.victims || []));
    const abductedThisNightId = room.witchContext?.abductedThisNightId || null;
    const newManipulations = room.witchContext?.newManipulations || [];
    const poisonedList = [];

    roleState.witchHealUsed = roleState.witchHealUsed || {};
    roleState.witchPoisonUsed = roleState.witchPoisonUsed || {};

    aliveWitches.forEach((w) => {
      const act = wActions[w.id];
      if (!act) return;

      if (act.healTargetId && !roleState.witchHealUsed[w.id]) {
        const idx = victims.findIndex((v) => v.id === act.healTargetId);
        if (idx !== -1) {
          roleState.witchHealUsed[w.id] = true;
          victims.splice(idx, 1);
        }
      }

      if (act.poisonTargetId && !roleState.witchPoisonUsed[w.id] && players[act.poisonTargetId]?.alive) {
        roleState.witchPoisonUsed[w.id] = true;
        poisonedList.push({
          id: act.poisonTargetId,
          name: players[act.poisonTargetId].name,
          killerType: "witch",
          killerIds: [w.id],
          cause: "ditemukan tewas keracunan tadi malam"
        });
      }
    });

    await commitMorningResolution(players, roleState, victims, poisonedList, abductedThisNightId, newManipulations);
  } finally {
    isTransitioning = false;
  }
}

async function commitMorningResolution(
  players,
  roleState,
  nightVictims,
  witchPoisonVictims,
  abductedThisNightId,
  newManipulations = []
) {
  const room = currentRoom;
  const day = room.dayCount;
  const initialDeaths = [];
  const causeById = {};
  const confirmedKillRecords = [];
  autoAdvanceStartedKey = "";

  roleState.toughGuyLives = roleState.toughGuyLives || {};
  roleState.toughGuyNotif = roleState.toughGuyNotif || {};
  roleState.cursedBlocked = roleState.cursedBlocked || {};
  roleState.demonProgress = roleState.demonProgress || {};
  roleState.manipulatedEffects = roleState.manipulatedEffects || {};

  // 1. Bersihkan efek Manipulator lama yang masa blokir malamnya sudah selesai di malam ini
  Object.keys(roleState.manipulatedEffects).forEach((pid) => {
    if (roleState.manipulatedEffects[pid].blockNight <= day) {
      delete roleState.manipulatedEffects[pid];
    }
  });

  // 2. Terapkan efek Manipulator baru dari malam ini (berlaku untuk Pagi ke-N & Malam ke-(N+1))
  (newManipulations || []).forEach((tid) => {
    if (players[tid]?.alive) {
      roleState.manipulatedEffects[tid] = {
        blockDay: day,
        blockNight: day + 1
      };
    }
  });

  // 3. Masukkan korban malam utama
  (nightVictims || []).forEach((v) => {
    if (players[v.id]?.alive && !initialDeaths.includes(v.id)) {
      initialDeaths.push(v.id);
      causeById[v.id] = v.cause || "ditemukan tewas tadi malam";
      confirmedKillRecords.push(v);
    }
  });

  // 4. Masukkan korban racun Witch (hormati 2 nyawa Tough Guy & Ghost abduction)
  (witchPoisonVictims || []).forEach((v) => {
    if (!players[v.id]?.alive || v.id === abductedThisNightId) return;
    if (initialDeaths.includes(v.id)) return;

    const pTarget = players[v.id];
    if (pTarget.role === "tough_guy") {
      const curLives = roleState.toughGuyLives[pTarget.id] ?? 2;
      if (curLives > 1) {
        roleState.toughGuyLives[pTarget.id] = curLives - 1;
        roleState.toughGuyNotif[pTarget.id] = day;
        return;
      }
    }
    initialDeaths.push(v.id);
    causeById[v.id] = v.cause;
    confirmedKillRecords.push(v);
  });

  // 5. Evaluasi Efek Bomber, Cursed, dan Misi Demon dari korban yang benar-benar tewas
  const pickKillerId = (rec) => {
    const aliveKillers = (rec.killerIds || []).filter((id) => players[id]?.alive);
    if (aliveKillers.length > 0) return pickRandom(aliveKillers);
    if (rec.killerType === "werewolf") {
      const fallbackWolves = Object.values(players).filter((p) => !p.isSpectator && p.alive && isKillingWolfRole(p.role));
      if (fallbackWolves.length > 0) return pickRandom(fallbackWolves).id;
    }
    return null;
  };

  let demonWinnerId = null;

  confirmedKillRecords.forEach((rec) => {
    const victim = players[rec.id];
    if (!victim) return;

    if (victim.role === "bomber") {
      const killerId = pickKillerId(rec);
      if (killerId && players[killerId]?.alive && !initialDeaths.includes(killerId)) {
        initialDeaths.push(killerId);
        causeById[killerId] = `ikut meledak tewas karena membunuh Bomber (${victim.name})`;
      }
    }

    if (victim.role === "cursed") {
      const killerId = pickKillerId(rec);
      if (killerId) {
        roleState.cursedBlocked[killerId] = true;
      }
    }

    if (rec.killerType === "demon" && rec.killerIds?.[0]) {
      const demId = rec.killerIds[0];
      roleState.demonProgress[demId] = roleState.demonProgress[demId] || { sentinel: false, king: false };

      if (victim.role === "sentinel") roleState.demonProgress[demId].sentinel = true;
      if (victim.role === "king") roleState.demonProgress[demId].king = true;

      const dm = roleState.demonMission || {};
      const prog = roleState.demonProgress[demId];
      const needS = Boolean(dm.hasSentinel);
      const needK = Boolean(dm.hasKing);
      if ((needS || needK) && (!needS || prog.sentinel) && (!needK || prog.king)) {
        demonWinnerId = demId;
      }
    }
  });

  // 6. Jalankan kematian & efek berantai (Lovers, Orphan -> Psychopath, Hunter, Apprentice Seer)
  const { notes, deadHunters } = processDeathsAndEffects(players, roleState, initialDeaths, causeById, true, day, true);

  // 7. Cek Kemenangan Instan Misi Demon (Demon mati & menang!)
  if (demonWinnerId && players[demonWinnerId]) {
    players[demonWinnerId].alive = false;
    const demName = players[demonWinnerId].name;
    const dm = roleState.demonMission || {};
    const targetDesc = dm.hasSentinel && dm.hasKing ? "Sentinel dan King" : dm.hasSentinel ? "Sentinel" : "King";
    const winMsg = `${notes.join("\n")}\n\n😈 ${demName} (Demon) telah menyelesaikan misinya membunuh ${targetDesc}, mengorbankan dirinya, dan MENANG SENDIRI!`;
    const winner = {
      team: "solo",
      title: "😈 DEMON MENANG!",
      desc: `${demName} berhasil menuntaskan misi membunuh ${targetDesc} lalu mati dan keluar sebagai pemenang tunggal!`
    };

    await update(ref(db, `rooms/${currentRoomCode}`), {
      players,
      roleState,
      autoAdvance: null,
      witchContext: null,
      announcement: `😈 ${winner.title} ${winner.desc}`,
      announcementMeta: makeAnnouncementMeta("😈", winner.title, winMsg),
      phase: "GAME_OVER",
      winner
    });
    return;
  }

  // 8. Ghost: Kembalikan warga yang diculik kemarin (hidup lagi!)
  Object.values(players).forEach((p) => {
    if (!p.isSpectator && p.abducted && p.abductedReturnDay === day) {
      p.alive = true;
      p.abducted = false;
      p.abductedReturnDay = null;
      notes.push(`👻 KEJUTAN! Ternyata ${p.name} belum mati — ia baru saja kembali hidup setelah diculik Ghost!`);
    }
  });

  // 9. Ghost: Proses penculikan malam ini (berita kematian palsu!)
  if (abductedThisNightId && players[abductedThisNightId]?.alive) {
    const target = players[abductedThisNightId];
    target.alive = false;
    target.abducted = true;
    target.abductedReturnDay = day + 1;
    notes.push(`${target.name} ditemukan tewas diserang Werewolf tadi malam!`);
  }

  // 10. Merchant pergi pada Pagi Hari ke-3
  if (day === 3) {
    Object.values(players).forEach((p) => {
      if (!p.isSpectator && p.alive && p.role === "merchant") {
        p.alive = false;
        p.leftVillage = true;
        notes.push(`${p.name} (Merchant) telah menyelesaikan urusannya dan pergi meninggalkan desa.`);
      }
    });
  }

  // 11. Berita Spellcaster membisukan warga
  if (roleState.silencedPlayerId && players[roleState.silencedPlayerId]?.alive) {
    notes.push(`🤐 ${players[roleState.silencedPlayerId].name} dibisukan oleh Spellcaster hari ini! Ia dilarang berbicara dan tidak bisa ikut voting.`);
  }

  const baseMsg = notes.length > 0
    ? notes.join("\n")
    : "Malam yang damai. Tidak ada korban jiwa tadi malam.";

  if (deadHunters.length > 0) {
    const firstHunterId = deadHunters[0];
    const hName = players[firstHunterId]?.name || "Hunter";
    await update(ref(db, `rooms/${currentRoomCode}`), {
      players,
      roleState,
      autoAdvance: null,
      witchContext: null,
      announcement: `☀️ Pagi Hari ke-${day}: ${baseMsg.replace(/\n/g, " ")}`,
      announcementMeta: makeAnnouncementMeta(
        "🔫",
        `Berita Pagi ke-${day} (Hunter Gugur!)`,
        `${baseMsg}\n\nTernyata ${hName} adalah Hunter! Ia sedang membidik 1 warga untuk ikut mati.`
      ),
      phase: "HUNTER_SHOT",
      hunterPending: {
        hunterId: firstHunterId,
        remainingHunters: deadHunters.slice(1),
        nextPhase: "DAY_DISCUSSION"
      },
      hunterAction: null
    });
    return;
  }

  const { winner, extraNotices } = checkAwakeningAndWin(players, roleState);
  const fullMsg = extraNotices.length > 0 ? `${baseMsg}\n\n${extraNotices.join("\n")}` : baseMsg;
  const announcement = `☀️ Pagi Hari ke-${day}: ${fullMsg.replace(/\n/g, " ")}`;

  if (winner) {
    await update(ref(db, `rooms/${currentRoomCode}`), {
      players,
      roleState,
      autoAdvance: null,
      witchContext: null,
      announcement,
      announcementMeta: makeAnnouncementMeta("🏆", winner.title, `${fullMsg}\n\n${winner.desc}`),
      phase: "GAME_OVER",
      winner
    });
    return;
  }

  const discussTime = Number(room.settings?.discussTime || 120);
  await update(ref(db, `rooms/${currentRoomCode}`), {
    players,
    roleState,
    autoAdvance: null,
    witchContext: null,
    announcement,
    announcementMeta: makeAnnouncementMeta("☀️", `Berita Pagi Hari ke-${day}`, fullMsg),
    phase: "DAY_DISCUSSION",
    timer: { remaining: discussTime, paused: false }
  });
}

// ==========================================
// 16. FASE SIANG, VOTING, TITAH RAJA & HUNTER
// ==========================================
async function startVotingPhase() {
  if (isTransitioning || !currentRoom) return;
  isTransitioning = true;
  try {
    const voteTime = Number(currentRoom.settings?.voteTime || 45);
    const day = currentRoom.dayCount;
    const minVotes = Math.floor(getAlivePlayers(currentRoom).length / 2) + 1;
    const txt = `Waktu diskusi selesai! Silakan pilih warga yang ingin dieksekusi (minimal ${minVotes} suara & tidak seri) atau klik Abstain.`;

    await update(ref(db, `rooms/${currentRoomCode}`), {
      phase: "DAY_VOTING",
      autoAdvance: null,
      kingAction: null,
      announcement: `⚖️ Voting Hari ke-${day} dibuka! Minimal ${minVotes} suara untuk eksekusi.`,
      announcementMeta: makeAnnouncementMeta("⚖️", `Voting Hari ke-${day} Dibuka`, txt),
      timer: { remaining: voteTime, paused: false }
    });
  } finally {
    isTransitioning = false;
  }
}

function getNextNightPhase(playersObj, nextDay, roleStateObj) {
  return getPrepActorsFor(playersObj, nextDay, roleStateObj).length > 0 ? "NIGHT_PREP" : "NIGHT";
}

async function executeKingDecree(kingId, targetId) {
  if (isTransitioning || !currentRoom) return;
  isTransitioning = true;

  try {
    const room = currentRoom;
    const day = room.dayCount;
    const players = JSON.parse(JSON.stringify(room.players || {}));
    const roleState = JSON.parse(JSON.stringify(room.roleState || {}));

    roleState.kingUsed = roleState.kingUsed || {};
    if (
      roleState.kingUsed[kingId] ||
      isManipulatedOnDay(kingId, day, roleState) ||
      !players[targetId]?.alive
    ) {
      await update(ref(db, `rooms/${currentRoomCode}`), { kingAction: null });
      return;
    }

    roleState.kingUsed[kingId] = true;
    roleState.silencedPlayerId = null;
    autoAdvanceStartedKey = "";

    const kingName = players[kingId]?.name || "Raja";
    const causeById = {
      [targetId]: `resmi dieksekusi langsung atas Titah Raja (${kingName})`
    };

    const { notes, deadHunters } = processDeathsAndEffects(players, roleState, [targetId], causeById, false, day, false);
    const resultLine = `👑 TITAH RAJA! ${notes.join("\n")}`;

    if (deadHunters.length > 0) {
      const firstHunterId = deadHunters[0];
      const hName = players[firstHunterId]?.name || "Hunter";
      await update(ref(db, `rooms/${currentRoomCode}`), {
        players,
        roleState,
        autoAdvance: null,
        kingAction: null,
        announcement: resultLine.replace(/\n/g, " "),
        announcementMeta: makeAnnouncementMeta(
          "👑",
          `Titah Raja Hari ke-${day} (Hunter Gugur!)`,
          `${resultLine}\n\nTernyata ${hName} adalah Hunter! Ia sedang membidik 1 warga untuk ikut mati.`
        ),
        phase: "HUNTER_SHOT",
        hunterPending: {
          hunterId: firstHunterId,
          remainingHunters: deadHunters.slice(1),
          nextPhase: "NIGHT"
        },
        hunterAction: null
      });
      return;
    }

    const { winner, extraNotices } = checkAwakeningAndWin(players, roleState);
    const fullMsg = extraNotices.length > 0 ? `${resultLine}\n\n${extraNotices.join("\n")}` : resultLine;

    if (winner) {
      await update(ref(db, `rooms/${currentRoomCode}`), {
        players,
        roleState,
        autoAdvance: null,
        kingAction: null,
        announcement: fullMsg.replace(/\n/g, " "),
        announcementMeta: makeAnnouncementMeta("🏆", winner.title, `${fullMsg}\n\n${winner.desc}`),
        phase: "GAME_OVER",
        winner
      });
      return;
    }

    const nextDay = day + 1;
    const nightTime = Number(room.settings?.nightTime || 45);
    await update(ref(db, `rooms/${currentRoomCode}`), {
      players,
      roleState,
      autoAdvance: null,
      kingAction: null,
      announcement: `${fullMsg.replace(/\n/g, " ")} 🌙 Malam Hari ke-${nextDay} segera tiba.`,
      announcementMeta: makeAnnouncementMeta(
        "👑",
        `Titah Raja → Malam ke-${nextDay}`,
        `${fullMsg}\n\nMalam Hari ke-${nextDay} segera tiba. Semua warga kembali tidur.`
      ),
      phase: getNextNightPhase(players, nextDay, roleState),
      dayCount: nextDay,
      timer: { remaining: nightTime, paused: false }
    });
  } finally {
    isTransitioning = false;
  }
}

async function resolveVoting() {
  if (isTransitioning || !currentRoom) return;
  isTransitioning = true;

  try {
    const room = currentRoom;
    const day = room.dayCount;
    const players = JSON.parse(JSON.stringify(room.players || {}));
    const roleState = JSON.parse(JSON.stringify(room.roleState || {}));
    const alive = Object.values(players).filter((p) => !p.isSpectator && p.alive);
    const eligible = getEligibleDayVoters(room);
    const votes = room.dayVotes?.[day] || {};

    roleState.silencedPlayerId = null;
    autoAdvanceStartedKey = "";

    const minVotes = Math.floor(alive.length / 2) + 1;
    const summary = calculateVoteSummary(votes, eligible, players, true);

    const voteRecapParts = summary.rows.map((r) => `${r.name} (${r.count})`);
    if (summary.abstainCount > 0) voteRecapParts.push(`Abstain (${summary.abstainCount})`);
    const voteRecapStr = voteRecapParts.length > 0 ? `Rekap suara: ${voteRecapParts.join(", ")}.` : "Tidak ada suara masuk.";

    let maxVotes = 0;
    let topCandidates = [];
    if (summary.rows.length > 0) {
      maxVotes = summary.rows[0].count;
      topCandidates = summary.rows.filter((r) => r.count === maxVotes).map((r) => r.targetId);
    }

    let resultLine = "";
    let deadHunters = [];

    if (topCandidates.length === 1 && maxVotes >= minVotes) {
      const victimId = topCandidates[0];
      const causeById = {
        [victimId]: `resmi dieksekusi dengan ${maxVotes} suara`
      };
      const res = processDeathsAndEffects(players, roleState, [victimId], causeById, false, day, false);
      resultLine = res.notes.join("\n");
      deadHunters = res.deadHunters;
    } else {
      let reason = "";
      if (maxVotes === 0) reason = "Semua warga abstain.";
      else if (topCandidates.length > 1) reason = "Suara tertinggi seri.";
      else reason = `Suara tertinggi (${maxVotes}) belum mencapai minimal ${minVotes} suara.`;
      resultLine = `${reason} Tidak ada warga yang dikeluarkan.`;
    }

    const announcement = `⚖️ Hasil Voting Hari ke-${day}: ${resultLine.replace(/\n/g, " ")}`;
    const fullPopupText = `${resultLine}\n\n${voteRecapStr}`;

    if (deadHunters.length > 0) {
      const firstHunterId = deadHunters[0];
      const hName = players[firstHunterId]?.name || "Hunter";
      await update(ref(db, `rooms/${currentRoomCode}`), {
        players,
        roleState,
        autoAdvance: null,
        kingAction: null,
        announcement,
        announcementMeta: makeAnnouncementMeta(
          "🔫",
          `Hasil Voting ke-${day} (Hunter Gugur!)`,
          `${fullPopupText}\n\nTernyata ${hName} adalah Hunter! Ia sedang membidik 1 warga untuk ikut mati.`
        ),
        phase: "HUNTER_SHOT",
        hunterPending: {
          hunterId: firstHunterId,
          remainingHunters: deadHunters.slice(1),
          nextPhase: "NIGHT"
        },
        hunterAction: null
      });
      return;
    }

    const { winner, extraNotices } = checkAwakeningAndWin(players, roleState);
    const finalPopup = extraNotices.length > 0 ? `${fullPopupText}\n\n${extraNotices.join("\n")}` : fullPopupText;

    if (winner) {
      await update(ref(db, `rooms/${currentRoomCode}`), {
        players,
        roleState,
        autoAdvance: null,
        kingAction: null,
        announcement,
        announcementMeta: makeAnnouncementMeta("🏆", winner.title, `${finalPopup}\n\n${winner.desc}`),
        phase: "GAME_OVER",
        winner
      });
      return;
    }

    const nextDay = day + 1;
    const nightTime = Number(room.settings?.nightTime || 45);
    await update(ref(db, `rooms/${currentRoomCode}`), {
      players,
      roleState,
      autoAdvance: null,
      kingAction: null,
      announcement: announcement + ` 🌙 Malam Hari ke-${nextDay} segera tiba.`,
      announcementMeta: makeAnnouncementMeta(
        "🌙",
        `Hasil Voting ke-${day} → Malam ke-${nextDay}`,
        `${finalPopup}\n\nMalam Hari ke-${nextDay} segera tiba. Semua warga kembali tidur.`
      ),
      phase: getNextNightPhase(players, nextDay, roleState),
      dayCount: nextDay,
      timer: { remaining: nightTime, paused: false }
    });
  } finally {
    isTransitioning = false;
  }
}

async function resolveHunterShot(targetId) {
  if (isTransitioning || !currentRoom) return;
  isTransitioning = true;

  try {
    const room = currentRoom;
    const day = room.dayCount || 1;
    const players = JSON.parse(JSON.stringify(room.players || {}));
    const roleState = JSON.parse(JSON.stringify(room.roleState || {}));
    const pending = room.hunterPending;
    const hunterName = players[pending?.hunterId]?.name || "Hunter";
    const isFromNight = pending?.nextPhase === "DAY_DISCUSSION";
    autoAdvanceStartedKey = "";

    let shotLine = "";
    let moreHunters = [];

    if (targetId && players[targetId]?.alive) {
      const causeById = {
        [targetId]: `tewas terkena tembakan terakhir ${hunterName}`
      };
      const res = processDeathsAndEffects(players, roleState, [targetId], causeById, true, day, isFromNight);
      shotLine = `🔫 ${res.notes.join("\n")}`;
      moreHunters = res.deadHunters;
    } else {
      shotLine = `🔫 ${hunterName} tidak menembak siapa pun.`;
    }

    const announcement = `${room.announcement || ""} ${shotLine.replace(/\n/g, " ")}`;

    const nextQueue = [...(pending?.remainingHunters || []), ...moreHunters];
    if (nextQueue.length > 0 && Object.values(players).some((p) => !p.isSpectator && p.alive)) {
      const nextHunterId = nextQueue[0];
      const nextHName = players[nextHunterId]?.name || "Hunter";
      await update(ref(db, `rooms/${currentRoomCode}`), {
        players,
        roleState,
        autoAdvance: null,
        announcement,
        announcementMeta: makeAnnouncementMeta(
          "🔫",
          "Tembakan Berantai Hunter!",
          `${shotLine}\n\nTernyata ${nextHName} juga seorang Hunter! Ia kini membidik 1 target.`
        ),
        hunterPending: {
          hunterId: nextHunterId,
          remainingHunters: nextQueue.slice(1),
          nextPhase: pending?.nextPhase || "DAY_DISCUSSION"
        },
        hunterAction: null
      });
      return;
    }

    const { winner, extraNotices } = checkAwakeningAndWin(players, roleState);
    const fullMsg = extraNotices.length > 0 ? `${shotLine}\n\n${extraNotices.join("\n")}` : shotLine;

    if (winner) {
      await update(ref(db, `rooms/${currentRoomCode}`), {
        players,
        roleState,
        autoAdvance: null,
        announcement,
        announcementMeta: makeAnnouncementMeta("🏆", winner.title, `${fullMsg}\n\n${winner.desc}`),
        hunterPending: null,
        hunterAction: null,
        phase: "GAME_OVER",
        winner
      });
      return;
    }

    if (pending?.nextPhase === "DAY_DISCUSSION") {
      const discussTime = Number(room.settings?.discussTime || 120);
      await update(ref(db, `rooms/${currentRoomCode}`), {
        players,
        roleState,
        autoAdvance: null,
        announcement,
        announcementMeta: makeAnnouncementMeta("🔫", "Tembakan Terakhir Hunter", `${fullMsg}\n\nDiskusi siang hari segera dimulai.`),
        hunterPending: null,
        hunterAction: null,
        phase: "DAY_DISCUSSION",
        timer: { remaining: discussTime, paused: false }
      });
    } else {
      const nextDay = day + 1;
      const nightTime = Number(room.settings?.nightTime || 45);
      await update(ref(db, `rooms/${currentRoomCode}`), {
        players,
        roleState,
        autoAdvance: null,
        announcement: announcement + ` 🌙 Malam Hari ke-${nextDay} segera tiba.`,
        announcementMeta: makeAnnouncementMeta("🔫", "Tembakan Terakhir Hunter", `${fullMsg}\n\nMalam Hari ke-${nextDay} segera tiba.`),
        hunterPending: null,
        hunterAction: null,
        phase: getNextNightPhase(players, nextDay, roleState),
        dayCount: nextDay,
        timer: { remaining: nightTime, paused: false }
      });
    }
  } finally {
    isTransitioning = false;
  }
}

async function resetToLobby() {
  if (!currentRoom || currentRoom.hostId !== myId) return;
  const players = JSON.parse(JSON.stringify(currentRoom.players || {}));
  Object.values(players).forEach((p) => {
    p.alive = !p.isSpectator;
    p.role = null;
    p.wasTraitor = false;
    p.wasWolfSeer = false;
    p.wasOrphan = false;
    p.leftVillage = false;
    p.abducted = false;
    p.abductedReturnDay = null;
  });

  botActionScheduledKey = "";
  autoAdvanceStartedKey = "";
  await update(ref(db, `rooms/${currentRoomCode}`), {
    phase: "LOBBY",
    dayCount: 0,
    players,
    announcement: "",
    announcementMeta: null,
    autoAdvance: null,
    prepActions: null,
    nightActions: null,
    witchActions: null,
    witchContext: null,
    dayVotes: null,
    kingAction: null,
    seerLogs: null,
    wolfSeerLogs: null,
    hunterPending: null,
    hunterAction: null,
    roleState: null,
    winner: null
  });
}

// ==========================================
// 17. MODAL INFO ROLE DI ROOM
// ==========================================
function openRolesModal() {
  if (!currentRoom) return;
  const cfg = currentRoom.roleConfig || {};
  const activeRoles = ROLE_ORDER.filter((k) => Number(cfg[k] || 0) > 0);

  if (activeRoles.length === 0) {
    $("modal-roles-body").innerHTML = `<p class="hint">Belum ada role yang dipilih oleh Host.</p>`;
  } else {
    $("modal-roles-body").innerHTML = activeRoles.map((k) => {
      const r = ROLES[k];
      return `
        <div class="modal-role-item">
          <div class="modal-role-head">
            <strong>${r.name} (×${cfg[k]})</strong>
            <span class="badge ${getTeamBadgeClass(r.team)}">${r.teamLabel}</span>
          </div>
          <p class="hint">${r.desc}</p>
        </div>
      `;
    }).join("");
  }

  $("modal-roles").classList.remove("hidden");
}

// ==========================================
// 18. EVENT LISTENER TOMBOL UI
// ==========================================
$("btn-create-room").addEventListener("click", createRoom);
$("btn-join-room").addEventListener("click", joinRoom);
$("btn-leave-room").addEventListener("click", leaveRoom);
$("btn-add-bot").addEventListener("click", addBot);

$("btn-copy-code").addEventListener("click", () => {
  if (!currentRoomCode) return;
  navigator.clipboard?.writeText(currentRoomCode);
  alert(`Kode room ${currentRoomCode} disalin!`);
});

$("btn-copy-link").addEventListener("click", () => {
  if (!currentRoomCode) return;
  const url = `${window.location.origin}${window.location.pathname}?room=${currentRoomCode}`;
  navigator.clipboard?.writeText(url);
  alert("Link undangan berhasil disalin!");
});

$("btn-open-roles-modal").addEventListener("click", openRolesModal);
$("btn-close-roles-modal").addEventListener("click", () => $("modal-roles").classList.add("hidden"));
$("modal-roles").addEventListener("click", (e) => {
  if (e.target === $("modal-roles")) $("modal-roles").classList.add("hidden");
});

$("btn-expand-announcement").addEventListener("click", () => {
  if (!currentRoom) return;
  openAnnouncementModal(currentRoom.announcementMeta, currentRoom.announcement);
});
$("btn-close-ann-modal").addEventListener("click", closeAnnouncementModal);
$("modal-announcement").addEventListener("click", (e) => {
  if (e.target === $("modal-announcement")) closeAnnouncementModal();
});

$("toggle-host-spectator").addEventListener("change", (e) => {
  if (!currentRoom || currentRoom.hostId !== myId) return;
  update(ref(db, `rooms/${currentRoomCode}/players/${myId}`), {
    isSpectator: e.target.checked
  });
});

$("select-timer-mode").addEventListener("change", (e) => {
  if (!currentRoom || currentRoom.hostId !== myId) return;
  update(ref(db, `rooms/${currentRoomCode}/settings`), { mode: e.target.value });
});

["input-night-time", "input-discuss-time", "input-vote-time"].forEach((id) => {
  $(id).addEventListener("change", () => {
    if (!currentRoom || currentRoom.hostId !== myId) return;
    update(ref(db, `rooms/${currentRoomCode}/settings`), {
      nightTime: Math.max(15, Number($("input-night-time").value) || 45),
      discussTime: Math.max(15, Number($("input-discuss-time").value) || 120),
      voteTime: Math.max(15, Number($("input-vote-time").value) || 45)
    });
  });
});

$("btn-start-game").addEventListener("click", startGame);

$("btn-toggle-role-card").addEventListener("click", () => {
  roleCardRevealed = !roleCardRevealed;
  if (roleCardRevealed) {
    const me = currentRoom?.players?.[myId];
    lastReadRoleSig = `${me?.role || ""}|${$("my-extra-info").innerHTML}`;
    hasUnreadRoleInfo = false;
    updateRoleCardHiddenText();
  }
  $("my-role-hidden").classList.toggle("hidden", roleCardRevealed);
  $("my-role-revealed").classList.toggle("hidden", !roleCardRevealed);
});

$("btn-host-pause").addEventListener("click", () => {
  if (!currentRoom || currentRoom.hostId !== myId) return;
  const nextPaused = !currentRoom.timer?.paused;
  update(ref(db, `rooms/${currentRoomCode}/timer`), { paused: nextPaused });
});

$("btn-host-skip").addEventListener("click", handleHostSkipClick);

// ==========================================
// 19. INISIALISASI SAAT HALAMAN DIBUKA
// ==========================================
const params = new URLSearchParams(window.location.search);
if (params.get("room")) {
  $("input-room-code").value = params.get("room").toUpperCase();
}

if (currentRoomCode) {
  enterRoom(currentRoomCode);
} else {
  showView("view-home");
}