document.addEventListener("DOMContentLoaded", () => {
  initContactForm();
  initSkillsTracker();
});

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const submitBtn = document.getElementById("submitBtn");
  const clearBtn = document.getElementById("clearBtn");
  const output = document.getElementById("form-output");
  const $ = (id) => document.getElementById(id);

  const fields = {
    firstName: $("firstName"), lastName: $("lastName"), email: $("email"),
    phone: $("phone"), address: $("address"),
    rating1: $("rating1"), rating2: $("rating2"), rating3: $("rating3")
  };

  const nameRe = /^[A-Za-zÀ-ž\s'-]+$/;
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRe = /^\+370 6\d{2} \d{5}$/;

  const fmtPhone = (v) => {
    let d = v.replace(/\D/g, "");
    if (d.startsWith("370")) d = d.slice(3);
    else if (d.startsWith("8") && d.length > 1) d = d.slice(1);
    if (!d.length) return "";
    if (!d.startsWith("6")) d = "6" + d;
    d = d.slice(0, 8);
    return d.length <= 3 ? `+370 ${d}` : `+370 ${d.slice(0, 3)} ${d.slice(3)}`;
  };

  const check = (k, format = false) => {
    const el = fields[k], v = el.value.trim();
    if (k === "phone") {
      if (format) el.value = fmtPhone(el.value);
      return !el.value ? "Phone number is required (+370 6xx xxxxx)." : phoneRe.test(el.value) ? "" : "Use format +370 6xx xxxxx.";
    }
    if (k.startsWith("rating")) {
      const lbl = $(`${k}Val`);
      if (lbl) lbl.textContent = el.value;
      const n = Number(el.value);
      return v === "" || Number.isNaN(n) || n < 1 || n > 10 ? "Rating must be 1 to 10." : "";
    }
    if (!v) return "This field is required.";
    if ((k === "firstName" || k === "lastName") && !nameRe.test(v)) return "Letters only.";
    if (k === "email" && !emailRe.test(v)) return "Enter a valid email address.";
    return "";
  };

  const setErr = (k, format = false) => {
    const el = fields[k], msg = check(k, format), err = $(`${el.id}Error`);
    el.classList.toggle("is-invalid", Boolean(msg));
    if (err) err.textContent = msg;
    return !msg;
  };

  const syncBtn = () => {
    submitBtn.disabled = !Object.keys(fields).every((k) => check(k, false) === "");
  };

  Object.keys(fields).forEach((k) => {
    const fn = () => { setErr(k, k === "phone"); syncBtn(); };
    fields[k].addEventListener("input", fn);
    fields[k].addEventListener("blur", fn);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = Object.keys(fields).every((k) => setErr(k, k === "phone"));
    submitBtn.disabled = !ok;
    if (!ok) return;

    const ratings = [1, 2, 3].map((i) => Number(fields[`rating${i}`].value));
    const avg = Number(((ratings[0] + ratings[1] + ratings[2]) / 3).toFixed(2));
    const data = {
      firstName: fields.firstName.value.trim(), lastName: fields.lastName.value.trim(),
      email: fields.email.value.trim(), phone: fields.phone.value.trim(),
      address: fields.address.value.trim(), ratings, average: avg
    };
    console.log("Form Submission:", data);
    if (output) {
      output.innerHTML = `<div class="result-card">
        <p><strong>First Name:</strong> ${data.firstName}</p>
        <p><strong>Last Name:</strong> ${data.lastName}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Phone:</strong> ${data.phone}</p>
        <p><strong>Address:</strong> ${data.address}</p>
        <p><strong>Ratings:</strong> ${ratings.join(", ")}</p>
        <div class="result-average">${data.firstName} ${data.lastName}: ${avg}</div>
      </div>`;
    }
  });

  clearBtn?.addEventListener("click", () => {
    form.reset();
    [1, 2, 3].forEach((i) => {
      fields[`rating${i}`].value = "5";
      if ($(`rating${i}Val`)) $(`rating${i}Val`).textContent = "5";
    });
    Object.values(fields).forEach((el) => {
      el.classList.remove("is-invalid");
      if ($(`${el.id}Error`)) $(`${el.id}Error`).textContent = "";
    });
    if (output) output.innerHTML = "";
    submitBtn.disabled = true;
  });
}

function initSkillsTracker() {
  if (!document.getElementById("skills-tracker")) return;

  const KEY = "folioone_skills_lw12_v1";
  const STATUSES = ["Planned", "In Progress", "Completed"];
  const DEFAULTS = [
    { id: "ui-ux", name: "UI/UX Design", status: "Planned", xp: 30 },
    { id: "bootstrap", name: "Bootstrap", status: "Planned", xp: 35 },
    { id: "responsive", name: "Responsive Design", status: "In Progress", xp: 40 },
    { id: "react", name: "React", status: "In Progress", xp: 45 },
    { id: "html5", name: "HTML5", status: "Completed", xp: 50 },
    { id: "css3", name: "CSS3", status: "Completed", xp: 45 },
    { id: "javascript", name: "JavaScript", status: "Completed", xp: 40 },
    { id: "git-github", name: "Git & GitHub", status: "Completed", xp: 35 }
  ];

  const $ = (id) => document.getElementById(id);
  const cols = { Planned: $("plannedSkills"), "In Progress": $("inProgressSkills"), Completed: $("completedSkillCards") };
  let skills = load();

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (!Array.isArray(data) || !data.length) return DEFAULTS.map((s) => ({ ...s }));
      const cleaned = data.filter((s) => s && typeof s.name === "string" && typeof s.xp === "number")
        .map((s, i) => ({ id: s.id || `s-${i}`, name: s.name, status: STATUSES.includes(s.status) ? s.status : "Planned", xp: s.xp }));
      return cleaned.length ? cleaned : DEFAULTS.map((s) => ({ ...s }));
    } catch { return DEFAULTS.map((s) => ({ ...s })); }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(skills)); } catch {}
  }

  function stats() {
    const done = skills.filter((s) => s.status === "Completed");
    const xp = done.reduce((sum, s) => sum + s.xp, 0);
    let level = 1, rank = "Beginner", min = 0, max = 50;
    if (xp >= 300) { level = 4; rank = "Professional"; min = 300; max = 300; }
    else if (xp >= 150) { level = 3; rank = "Specialist"; min = 150; max = 300; }
    else if (xp >= 50) { level = 2; rank = "Trainee"; min = 50; max = 150; }
    const pct = level === 4 ? 100 : Math.min(Math.max(((xp - min) / (max - min)) * 100, 0), 100);
    const total = skills.length, doneCount = done.length;
    return {
      xp, level, rank, max, pct, total, doneCount,
      planned: skills.filter((s) => s.status === "Planned").length,
      progress: skills.filter((s) => s.status === "In Progress").length,
      rate: total ? Number(((doneCount / total) * 100).toFixed(1)) : 0
    };
  }

  function render() {
    const frags = { Planned: document.createDocumentFragment(), "In Progress": document.createDocumentFragment(), Completed: document.createDocumentFragment() };
    skills.forEach((s) => {
      if (!frags[s.status]) return;
      const card = document.createElement("div");
      card.className = "skill-card";
      card.innerHTML = `<h4>${s.name}</h4><span class="skill-status">${s.status}</span><p class="skill-xp">${s.xp} XP</p><label class="skill-status-label" for="st-${s.id}">Status:</label>`;
      const sel = document.createElement("select");
      sel.id = `st-${s.id}`;
      sel.className = "skill-status-select";
      STATUSES.forEach((st) => {
        const opt = new Option(st, st, st === s.status, st === s.status);
        sel.add(opt);
      });
      sel.addEventListener("change", (e) => {
        s.status = e.target.value;
        save();
        update();
      });
      card.appendChild(sel);
      frags[s.status].appendChild(card);
    });
    Object.keys(cols).forEach((k) => cols[k]?.replaceChildren(frags[k]));
  }

  function updateUI(st) {
    $("totalXP").textContent = `${st.xp} XP`;
    $("levelText").textContent = `Level ${st.level}`;
    $("rankText").textContent = st.rank;
    $("xpLabel").textContent = st.level === 4 ? `${st.xp} XP (Max Level)` : `${st.xp} / ${st.max} XP (Level ${st.level} → ${st.level + 1})`;
    $("progressDescription").textContent = st.level === 4 ? "Maximum level reached (Level 4 — Professional)." : `${Math.max(st.max - st.xp, 0)} XP remaining until Level ${st.level + 1}.`;
    $("xpProgress").style.width = `${st.pct}%`;
    $("progressBar").setAttribute("aria-valuenow", Math.round(st.pct));
    $("totalSkills").textContent = st.total;
    $("completedSkills").textContent = st.doneCount;
    $("completionRate").textContent = `${st.rate}%`;
    $("plannedCount").textContent = st.planned;
    $("progressCount").textContent = st.progress;
    $("completedCount").textContent = st.doneCount;
  }

  function update() {
    render();
    updateUI(stats());
  }

  update();
}