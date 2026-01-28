console.log("script.js 読み込みOK");

const startScreen = document.getElementById("startScreen");
const mainScreen = document.getElementById("mainScreen");

const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");

const timeEl = document.getElementById("time");
const moneyEl = document.getElementById("money");

const cigsInput = document.getElementById("cigsPerDay");
const priceInput = document.getElementById("pricePerPack");

const lifeEl = document.getElementById("life");
const cigsEl = document.getElementById("cigs");


const START_KEY = "kinen_start";
const CIGS_KEY = "kinen_cigs";
const PRICE_KEY = "kinen_price";

let timer = null;

const milestones = {
  time: [
    { sec: 10, label: "10秒達成！" },
    { sec: 3600, label: "禁煙1時間達成！" },
    { sec: 21600, label: "禁煙6時間達成！" },
    { sec: 86400, label: "禁煙1日達成！" }
  ],
  money: [
    { yen: 500, label: "500円節約達成！" },
    { yen: 1000, label: "1,000円節約達成！" }
  ],
  cigarettes: [
    { count: 10, label: "10本分我慢できた！" },
    { count: 50, label: "50本分我慢できた！" }
  ]
};

const darkToggle = document.getElementById("darkToggle");
const THEME_KEY = "kinen_theme";

// ===== 起動時 =====
const savedTheme = localStorage.getItem(THEME_KEY);
if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

const savedStart = localStorage.getItem(START_KEY);

if (savedStart) {
  showMain();
  startTimer(Number(savedStart));
} else {
  showStart();
}

if (document.body.classList.contains("dark")) {
  darkToggle.textContent = "☀️ ライトモード";
}

// ===== 禁煙スタート =====
startBtn.onclick = () => {
  const startTime = Date.now();

  const cigsPerDay = Number(cigsInput.value);
  const pricePerPack = Number(priceInput.value);

  localStorage.setItem(START_KEY, startTime);
  localStorage.setItem(CIGS_KEY, cigsPerDay);
  localStorage.setItem(PRICE_KEY, pricePerPack);

  showMain();
  startTimer(startTime);
};

// ===== 禁煙をやめる =====
resetBtn.onclick = () => {
  clearInterval(timer);
  localStorage.clear();
  showStart();
};

// ===== ダークモード切替 =====
darkToggle.onclick = () => {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");

  darkToggle.textContent = isDark
    ? "☀️ ライトモード"
    : "🌙 ダークモード";
};

// ===== 表示切り替え =====
function showStart() {
  startScreen.style.display = "block";
  mainScreen.style.display = "none";
}

function showMain() {
  startScreen.style.display = "none";
  mainScreen.style.display = "block";
}

// ===== タイマー & 計算 =====
function startTimer(startTime) {
  clearInterval(timer);

  const cigsPerDay = Number(localStorage.getItem(CIGS_KEY));
  const pricePerPack = Number(localStorage.getItem(PRICE_KEY));

  const dailyCost = (cigsPerDay / 20) * pricePerPack;
  const costPerSecond = dailyCost / 86400;
  const lifeMinutesPerDay = cigsPerDay * 5;
  const lifeMinutesPerSecond = lifeMinutesPerDay / 86400;


  timer = setInterval(() => {
    const diff = Date.now() - startTime;
    const totalSeconds = Math.floor(diff / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    timeEl.textContent =
      `${days}日 ${String(hours).padStart(2,"0")}時間 ` +
      `${String(minutes).padStart(2,"0")}分 ` +
      `${String(seconds).padStart(2,"0")}秒`;

    const rawMoney = totalSeconds * costPerSecond;
    const savedMoney = Math.floor(rawMoney / 10) * 10;

    moneyEl.textContent = `¥${savedMoney.toLocaleString()}`;
    const lifeTotalMinutes = totalSeconds * lifeMinutesPerSecond;

    const lifeDays = Math.floor(lifeTotalMinutes / (60 * 24));
    const lifeHours = Math.floor((lifeTotalMinutes % (60 * 24)) / 60);
    const lifeMinutes = Math.floor(lifeTotalMinutes % 60);

    lifeEl.textContent =
      `${lifeDays}日 ${String(lifeHours).padStart(2,"0")}時間 ` +
      `${String(lifeMinutes).padStart(2,"0")}分`;
    
    const cigsPerSecond = cigsPerDay / 86400;
    const avoidedCigs = Math.floor(totalSeconds * cigsPerSecond);

    cigsEl.textContent = `${avoidedCigs}本`;
    
    checkMilestones(
      totalSeconds,
      savedMoney,
      avoidedCigs
    );


  }, 1000);
}

function showMilestone(text) {
  const el = document.getElementById("milestone");
  el.textContent = text;
  el.classList.remove("hidden");
  el.classList.add("show");

  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.classList.add("hidden"), 300);
  }, 3000);
}

function checkMilestones(seconds, money, cigarettes) {
  const achieved = JSON.parse(
    localStorage.getItem("achievedMilestones") || "[]"
  );

  function trigger(id, message) {
    if (achieved.includes(id)) return;

    achieved.push(id);
    localStorage.setItem(
      "achievedMilestones",
      JSON.stringify(achieved)
    );

    showMilestone(message);
  }

  milestones.time.forEach(m => {
    if (seconds >= m.sec) {
      trigger(`time-${m.sec}`, m.label);
    }
  });

  milestones.money.forEach(m => {
    if (money >= m.yen) {
      trigger(`money-${m.yen}`, m.label);
    }
  });

  milestones.cigarettes.forEach(m => {
    if (cigarettes >= m.count) {
      trigger(`cig-${m.count}`, m.label);
    }
  });
}


