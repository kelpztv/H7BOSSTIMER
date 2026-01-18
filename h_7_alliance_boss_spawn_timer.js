// H7 Alliance Boss Spawn Timer – Full Working Logic
// Timezone base: Asia/Manila (UTC+8)
// Admin password: H7bossings

const ADMIN_PASSWORD = "H7bossings";
let isAdmin = false;

// ===== Utility Functions =====
const nowPH = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Manila" }));

const minutesDiff = (a, b) => Math.floor((b - a) / 60000);

const formatCountdown = (ms) => {
  if (ms <= 0) return "SPAWNING";
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}h ${m}m ${s}s`;
};

// ===== Admin Login =====
window.loginAdmin = () => {
  const pw = prompt("Enter admin password:");
  if (pw === ADMIN_PASSWORD) {
    isAdmin = true;
    alert("Admin mode enabled");
    render();
  } else alert("Wrong password");
};

// ===== Boss Config =====
const bosses = [
  { name: "Venatus", type: "interval", hours: 10 },
  { name: "Viorent", type: "interval", hours: 10 },
  { name: "Ego", type: "interval", hours: 21 },

  { name: "Clemantis", type: "multi", times: [ { d: 1, t: "13:30" }, { d: 4, t: "21:00" } ] },
  { name: "Saphirus", type: "multi", times: [ { d: 0, t: "19:00" }, { d: 2, t: "13:30" } ] },
  { name: "Thymele", type: "multi", times: [ { d: 1, t: "21:00" }, { d: 3, t: "13:30" } ] },
  { name: "Auraq", type: "multi", times: [ { d: 5, t: "00:00" }, { d: 3, t: "23:00" } ] },
  { name: "Icaruthia", type: "multi", times: [ { d: 2, t: "23:00" }, { d: 5, t: "23:00" } ] },
  { name: "Motti", type: "multi", times: [ { d: 3, t: "21:00" }, { d: 6, t: "21:00" } ] },

  { name: "Milavy", type: "fixed", d: 6, t: "17:00" },
  { name: "Ringor", type: "fixed", d: 6, t: "19:00" },
  { name: "Roderick", type: "fixed", d: 5, t: "21:00" },
  { name: "Chaiflock", type: "fixed", d: 6, t: "00:00" },
  { name: "Benji", type: "fixed", d: 0, t: "23:00" },
  { name: "Nevaeh", type: "fixed", d: 0, t: "00:00" },

  { name: "Lady Dalia", type: "interval", hours: 18 },
  { name: "General Aquleus", type: "interval", hours: 29 },
  { name: "Amentis", type: "interval", hours: 29 },
  { name: "Baron Braudmore", type: "interval", hours: 32 },
  { name: "Wannitas", type: "interval", hours: 48 },
  { name: "Metus", type: "interval", hours: 48 },
  { name: "Duplican", type: "interval", hours: 48 },
  { name: "Shuliar", type: "interval", hours: 35 },
  { name: "Gareth", type: "interval", hours: 32 },
  { name: "Titore", type: "interval", hours: 37 },
  { name: "Larba", type: "interval", hours: 35 },
  { name: "Catena", type: "interval", hours: 35 },
  { name: "Secreta", type: "interval", hours: 62 },
  { name: "Ordo", type: "interval", hours: 62 },
  { name: "Asta", type: "interval", hours: 62 },
  { name: "Supore", type: "interval", hours: 62 }
];

// ===== Timer Logic =====
const getNextFixed = (d, t) => {
  const base = nowPH();
  const [hh, mm] = t.split(":").map(Number);
  let next = new Date(base);
  next.setHours(hh, mm, 0, 0);
  next.setDate(base.getDate() + ((7 + d - base.getDay()) % 7));
  if (next <= base) next.setDate(next.getDate() + 7);
  return next;
};

const getNextMulti = (times) => {
  const base = nowPH();
  return times.map(x => getNextFixed(x.d, x.t)).sort((a,b)=>a-b)[0];
};

// ===== Render =====
function render() {
  const container = document.getElementById("boss-list");
  container.innerHTML = "";

  const enriched = bosses.map(b => {
    let next;
    const saved = localStorage.getItem(b.name);

    if (b.type === "interval" && saved) {
      next = new Date(saved);
    } else if (b.type === "interval") {
      next = null;
    } else if (b.type === "fixed") {
      next = saved ? new Date(saved) : getNextFixed(b.d, b.t);
    } else {
      next = saved ? new Date(saved) : getNextMulti(b.times);
    }

    return { ...b, next };
  });

  enriched.sort((a,b)=> (a.next || Infinity) - (b.next || Infinity));

  enriched.forEach(b => {
    const card = document.createElement("div");
    card.className = "boss-card";

    let timerText = "Not set";
    let highlight = false;

    if (b.next) {
      const diff = b.next - nowPH();
      timerText = formatCountdown(diff);
      highlight = diff <= 5 * 60000 && diff > 0;
    }

    if (highlight) card.style.boxShadow = "0 0 12px red";

    card.innerHTML = `
      <div class="boss-name">${b.name}</div>
      <div class="boss-timer">${timerText}</div>
    `;

    if (isAdmin) {
      if (b.type === "interval") {
        const btn = document.createElement("button");
        btn.textContent = "Reset";
        btn.onclick = () => {
          const next = new Date(nowPH().getTime() + b.hours * 3600000);
          localStorage.setItem(b.name, next);
          render();
        };
        card.appendChild(btn);
      }

      if (b.type === "fixed") {
        const btn = document.createElement("button");
        btn.textContent = "Reset";
        btn.onclick = () => {
          const next = getNextFixed(b.d, b.t);
          localStorage.setItem(b.name, next);
          render();
        };
        card.appendChild(btn);
      }

      if (b.type === "multi") {
        const btn = document.createElement("button");
        btn.textContent = "Next Day ▶";
        btn.onclick = () => {
          const current = b.next;
          const future = b.times.map(x => getNextFixed(x.d, x.t)).filter(d => d > current);
          localStorage.setItem(b.name, future[0]);
          render();
        };
        card.appendChild(btn);
      }
    }

    container.appendChild(card);
  });
}

setInterval(render, 1000);
render();
