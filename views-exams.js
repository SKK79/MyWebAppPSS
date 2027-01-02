// Exams > Exam Dashboard and Exam Setup
(() => {
  const DASH = "exams-dashboard", SETUP = "exams-setup";
  const MONTHS = ["Baishakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
  const TODAY = "16 Poush 2083";
  const FAC = ["School K-10", "Management (+2)", "Science (+2)", "Education (+2)", "Humanities (+2)", "Law (+2)"];
  const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String(from + i));
  const SESSIONS = range(2070, 2095), DATE_YEARS = range(2072, 2095);
  const MODS = ["Exam Model Old", "For Class EDC to 3", "For Class 4 to 8", "For Class 9 to 12"];
  const ui = { fac: "School K-10", year: "2083", q: "", list: false, tab: "terms", quick: false, key: "no", dir: 1, mod: MODS[0], draft: null };
  const num = d => { const [day, m, y] = d.split(" "); return y * 10000 + MONTHS.indexOf(m) * 100 + Number(day); };
  const data = () => STATE.exams || {
    terms: [
      { id: "T1", fac: "School K-10", year: "2083", no: 1, name: "FIRST TERMINAL EXAMINATION", weight: 100, start: "21 Shrawan 2083", end: "29 Shrawan 2083", result: "4 Bhadra 2083", time: "01:10", entry: "Enabled", type: "Internal Exam" },
      { id: "T2", fac: "School K-10", year: "2083", no: 2, name: "SECOND TERM EXAM", weight: 100, start: "13 Poush 2083", end: "23 Poush 2083", result: "6 Magh 2083", time: "07:30", entry: "Enabled", type: "Internal Exam" }
    ], results: [], classes: {}
  };
  const store = d => { STATE.exams = d; saveState(STATE); };
  const go = route => { const b = document.body.appendChild(document.createElement("button")); b.dataset.route = route; b.click(); b.remove(); };
  const draw = () => { const y = scrollY; go(ui.route); scrollTo(0, y); };
  const terms = () => data().terms.filter(t => t.fac === ui.fac && t.year === ui.year);
  const status = t => num(TODAY) < num(t.start) ? "Upcoming" : num(TODAY) <= num(t.end) ? "In progress" : num(TODAY) < num(t.result) ? "Grading" : "Published";
  const btn = (a, label, cls = "", extra = "") => `<button type="button" class="sd-btn ${cls}" data-ex="${a}" ${extra}>${label}</button>`;
  const pick = (name, list, now, label) => `<select class="sd-btn sd-sel" data-exsel="${name}" aria-label="${label}">${list.map(x => `<option value="${x}" ${x === now ? "selected" : ""}>${name === "year" && ui.route === DASH ? `${x}/${String(+x + 1).slice(2)}` : x}</option>`).join("")}</select>`;
  const filters = extra => `${pick("fac", FAC, ui.fac, "Faculty")}${pick("year", SESSIONS, ui.year, "Session")}${extra || ""}`;
  const head = (title, text, action) => `<div class="ad-head"><div><h2>${title}</h2><p class="sd-muted">${text}</p></div>${action || ""}</div>`;
  const empty = (title, text, action) => `<div class="ex-empty"><b>${title}</b><p class="sd-muted">${text}</p>${action}</div>`;
  const table = (cols, rows) => `<div class="table-wrapper" tabindex="0"><table class="data-table ar-table"><thead><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;

  const cards = () => {
    const list = terms().filter(t => `${t.no} ${t.name}`.toLowerCase().includes(ui.q.toLowerCase()));
    if (!list.length) return `<section class="sf-card">${empty("No terminal exams yet", "Create a terminal exam for this faculty and session to get started.", btn("add-term", "+ New Term", "is-on"))}</section>`;
    return `<div class="${ui.list ? "" : "st-grid"}">${list.map(t => `<section class="sf-card"><h3><span>${t.no}. ${esc(t.name)}</span></h3><p class="sd-muted">${t.start} to ${t.end}<br>Result: ${t.result}</p><span class="ar-badge is-Approved">${status(t)}</span></section>`).join("")}</div>`;
  };

  VIEWS[DASH] = () => {
    ui.route = DASH;
    const all = terms(), count = s => all.filter(t => status(t) === s).length;
    return `<div class="sd-page">${head("Exam Dashboard", "Every terminal exam for a faculty and session. Pick one to run it end to end.", btn("add-term", "+ New Term", "is-on"))}
      <div class="sf-card"><div class="sd-bar">${filters(`<input class="sd-btn ar-search" id="ex-q" placeholder="Filter by exam name or number…" aria-label="Filter exams" value="${esc(ui.q)}" />${btn("grid", "⊞", ui.list ? "" : "is-on", 'aria-label="Grid view"')}${btn("list", "☰", ui.list ? "is-on" : "", 'aria-label="List view"')}`)}</div>
        <div class="sd-bar"><b>Manage</b>${btn("tab", "Terminals", "", 'data-tab="terms"')}${btn("tab", "Result Modules", "", 'data-tab="results"')}${btn("tab", "Class Modules", "", 'data-tab="classes"')}${btn("units", "Theme / Units")}</div></div>
      <div class="ex-kpis">${[["Terminals", all.length], ["In progress", count("In progress")], ["Grading", count("Grading")], ["Published", count("Published")]].map(k => `<div class="sf-card"><small>${k[0]}</small><b>${k[1]}</b></div>`).join("")}</div>
      <div id="ex-cards">${cards()}</div></div>`;
  };

  function termsTab() {
    const list = terms().sort((a, b) => {
      const v = t => ["start", "end", "result"].includes(ui.key) ? num(t[ui.key]) : t[ui.key];
      return (v(a) > v(b) ? 1 : v(a) < v(b) ? -1 : 0) * ui.dir;
    });
    const sort = (k, t) => `<button type="button" class="ml-sort" data-ex="sort" data-key="${k}">${t} ↕</button>`;
    const cell = (t, k) => ui.quick ? `<input class="sd-btn ex-in" data-exq="${k}" data-id="${t.id}" value="${esc(t[k])}" aria-label="${k}" />` : esc(t[k]);
    return `${head("Exam Term List", "Terminal exams of an academic session: weightage, dates, result time and mark entry.", btn("add-term", "+ Add Term Exam", "is-on"))}
      <div class="sf-card ar-bar">${filters()}<span class="sd-right">${btn("quick", ui.quick ? "Done" : "✏️ Quick Edit", ui.quick ? "is-on" : "")}</span></div>
      <section class="sf-card">${list.length ? table([sort("no", "Number"), sort("name", "Name"), sort("weight", "Final Weightage"), sort("start", "Start Date"), sort("end", "End Date"), sort("result", "Result Date"), "Result Time", "Mark Entry", "Exam Type"],
        list.map(t => `<tr><td>${t.no}</td><td>${cell(t, "name")}</td><td>${cell(t, "weight")} %</td><td>${cell(t, "start")}</td><td>${cell(t, "end")}</td><td>${cell(t, "result")}</td><td>${cell(t, "time")}</td><td>${btn("entry", t.entry, "", `data-id="${t.id}"`)}</td><td><span class="ar-badge is-Approved">${t.type}</span></td></tr>`).join(""))
        : empty("No term exam yet", "Add the first one for this faculty and session.", "")}</section>`;
  }

  function resultsTab() {
    const list = data().results.filter(r => r.fac === ui.fac && r.year === ui.year && r.mod === ui.mod);
    const add = btn("add-result", "📋 Add Result Module", "is-on");
    return `${head("Manage Result Module", "Result modules of an exam module, with their evaluation schema, grade sheet and mark entry switch.", add)}
      <div class="sf-card ar-bar">${filters(pick("mod", MODS, ui.mod, "Exam module"))}</div>
      <section class="sf-card"><p class="sd-muted">${list.length} result modules</p>${table(["Name", "Publish date", "Main evaluation schema", "Grade sheet", "Mark entry"], list.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.date)}</td><td>${esc(r.schema)}</td><td>${esc(r.sheet)}</td><td>${esc(r.entry)}</td></tr>`).join(""))}
        ${list.length ? "" : empty("No result module yet", "This faculty, session and exam module has no result module.", add)}</section>`;
  }

  function classesTab() {
    const plus = ui.fac !== "School K-10";
    const list = plus ? ["12", "11"] : ["10", "9", "8", "7", "6", "5", "4", "3", "2", "1", "UKG", "LKG"];
    const key = c => `${ui.fac}|${ui.year}|${c}`;
    const start = c => plus || ["10", "9", "8"].includes(c) ? MODS[3] : ["7", "6"].includes(c) ? MODS[2] : MODS[1];
    const now = c => ui.draft?.[key(c)] || data().classes[key(c)] || start(c);
    return `${head("Session Wise Class Exam Module", "Choose the active exam module of each class.")}
      <div class="sf-card ar-bar">${filters()}</div>
      <section class="sf-card">${table(["SN", "Class", "Active module"], list.map((c, i) => `<tr><td>${i + 1}</td><td><b>${c}</b></td><td><div class="ex-radios" role="radiogroup" aria-label="Module for class ${c}">${MODS.map(m => `<label class="${now(c) === m ? "is-on" : ""}"><input type="radio" name="m${c}" data-exmod="${key(c)}" value="${m}" ${now(c) === m ? "checked" : ""} /> ${m}</label>`).join("")}</div></td></tr>`).join(""))}</section>
      <div class="sf-card sm-row"><span>${ui.draft ? "You have unsaved changes." : "All classes are saved."}</span>${btn("save-classes", "💾 Save", "is-on")}</div>`;
  }

  const star = '<i class="ad-star">*</i>';
  const options = (list, now, first) => (first ? `<option value="">${first}</option>` : "") + list.map(x => `<option ${x === now ? "selected" : ""}>${x}</option>`).join("");
  const field = (label, control, required = true) => `<label class="ad-field"><span>${label}${required ? star : ""}</span>${control}</label>`;
  const bsDate = (name, label) => `<fieldset class="ex-date"><legend>${label}${star}</legend>
    <select class="sd-btn" name="${name}D" required aria-label="${label}: day">${options(range(1, 32), "", "Day")}</select>
    <select class="sd-btn" name="${name}M" required aria-label="${label}: month">${options(MONTHS, "", "Month")}</select>
    <select class="sd-btn" name="${name}Y" required aria-label="${label}: year">${options(DATE_YEARS, "", "Year")}</select></fieldset>`;
  const box = (title, body) => `<section class="sf-card"><h3><span>${title}</span></h3><div class="ad-grid">${body}</div></section>`;

  function addTerm() {
    const next = Math.max(0, ...terms().map(t => t.no)) + 1;
    return `<div class="sd-page"><form id="ex-term" class="ex-form">
      ${head("Add New Term", "Create a terminal exam for one faculty and academic session.", btn("term-list", "← Exam Term List"))}
      ${box("Faculty and session", field("Faculty", `<select class="sd-btn" name="fac" required>${options(FAC, ui.fac, "Select Faculty *")}</select>`) + field("Academic session", `<select class="sd-btn" name="year" required>${options(SESSIONS, ui.year)}</select>`))}
      ${box("Term", field("Terminal exam number", `<input class="sd-btn" name="no" type="number" min="1" value="${next}" required />`) + field("Terminal exam name", `<input class="sd-btn" name="name" placeholder="Terminal Exam Name *" required pattern=".*\\S.*" />`)
        + field("Annual weightage (%)", `<input class="sd-btn" name="weight" type="number" min="0" max="100" value="100" required />`) + field("Exam type", `<select class="sd-btn" name="type">${options(["Internal Exam", "External Exam"])}</select>`, false))}
      ${box("Dates (B.S.)", bsDate("start", "Exam start date") + bsDate("end", "Exam end date") + bsDate("result", "Exam result date") + field("Exam result time", `<input class="sd-btn" name="time" type="time" required />`))}
      <section class="sf-card sm-row"><span class="ex-error" role="status">Enter the term number and name to save.</span>
        <span class="sd-bar">${btn("term-list", "Close")}<button type="submit" class="sd-btn is-on" disabled>Save term</button></span></section>
    </form></div>`;
  }

  VIEWS[SETUP] = () => {
    ui.route = SETUP;
    if (ui.adding) return addTerm();
    return `<div class="sd-page"><div class="sf-tabs ar-tabs">${[["terms", "📁 Exam Terms"], ["results", "✅ Result Setup"], ["classes", "▦ Class Modules"]].map(([k, t]) => `<button type="button" class="${ui.tab === k ? "is-on" : ""}" data-ex="tab" data-tab="${k}">${t}</button>`).join("")}</div>
      ${ui.tab === "terms" ? termsTab() : ui.tab === "results" ? resultsTab() : classesTab()}</div>`;
  };

  const dlg = document.body.appendChild(document.createElement("dialog"));
  dlg.className = "ex-dialog";
  const datePattern = `\\d{1,2} (${MONTHS.join("|")}) 20\\d\\d`;
  const input = (name, label, value = "", extra = "required") => `<label>${label}<input name="${name}" value="${value}" ${extra} /></label>`;
  const dateInput = (name, label) => input(name, `${label} (e.g. ${TODAY})`, "", `required pattern="${datePattern}"`);
  const select = (name, label, list, now) => `<label>${label}<select name="${name}">${list.map(x => `<option ${x === now ? "selected" : ""}>${x}</option>`).join("")}</select></label>`;
  const open = (title, kind, body) => {
    dlg.classList.remove("side");
    dlg.innerHTML = `<form data-kind="${kind}"><h3>${title}</h3>${kind === "result" ? "" : `<p>${esc(ui.fac)} · ${ui.year}</p>`}${body}<p class="ex-error" role="alert"></p><div><button type="button" data-ex="close">Cancel</button><button type="submit">Save</button></div></form>`;
    dlg.showModal();
  };

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ex]");
    if (!b) return;
    const a = b.dataset.ex;
    if (a === "close") return dlg.close();
    if (a === "add-term") { ui.adding = true; ui.tab = "terms"; go(SETUP); return scrollTo(0, 0); }
    if (a === "term-list") { ui.adding = false; return go(SETUP); }
    if (a === "add-result") {
      open("Add Result", "result", select("fac", "Select Faculty", FAC, ui.fac) + select("year", "Select Academic Session", SESSIONS, ui.year) + select("mod", "Select Exam Module", MODS, ui.mod)
        + input("name", "Result Title") + input("date", "Result Publish Date (B.S.)", "", 'required placeholder="2083/10/06" pattern="20(7[2-9]|8\\d|9[0-5])/(0[1-9]|1[0-2])/(0[1-9]|[12]\\d|3[0-2])"')
        + select("sheet", "Select Grade Sheet", ["CDC 2079 Internal Evaluation", "Standard Grade Sheet"]) + '<label class="ex-check"><input type="checkbox" name="entry" checked /> Enable Mark Entry</label>');
      dlg.classList.add("side");
      return;
    }
    if (a === "units") return alert("Theme / Units is not built yet. Send its screenshot.");
    if (a === "tab") { ui.tab = b.dataset.tab; return ui.route === SETUP ? draw() : go(SETUP); }
    if (a === "grid" || a === "list") ui.list = a === "list";
    if (a === "quick") ui.quick = !ui.quick;
    if (a === "sort") { ui.dir = ui.key === b.dataset.key ? -ui.dir : 1; ui.key = b.dataset.key; }
    if (a === "entry") { const d = data(), t = d.terms.find(x => x.id === b.dataset.id); t.entry = t.entry === "Enabled" ? "Disabled" : "Enabled"; store(d); }
    if (a === "save-classes" && ui.draft) { const d = data(); Object.assign(d.classes, ui.draft); ui.draft = null; store(d); }
    draw();
  });

  document.addEventListener("submit", e => {
    if (!dlg.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    const row = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
    if (row.start && (num(row.end) < num(row.start) || num(row.result) < num(row.end))) { dlg.querySelector(".ex-error").textContent = "Dates must be in order: start, end, result."; return; }
    const d = data(), kind = e.target.dataset.kind;
    if (kind === "term") d.terms.push({ ...row, no: +row.no, weight: +row.weight, id: `T${Date.now()}`, fac: ui.fac, year: ui.year });
    else { d.results.push({ ...row, schema: "—", entry: row.entry ? "Enabled" : "Disabled" }); Object.assign(ui, { fac: row.fac, year: row.year, mod: row.mod }); }
    store(d);
    dlg.close();
    draw();
  }, true);

  document.addEventListener("change", e => {
    const el = e.target, ds = el.dataset;
    if (ds.exsel) { ui[ds.exsel] = el.value; ui.draft = null; draw(); }
    if (ds.exmod) { ui.draft = { ...ui.draft, [ds.exmod]: el.value }; draw(); }
    if (ds.exq) {
      const d = data(), t = d.terms.find(x => x.id === ds.id), k = ds.exq, v = el.value.trim(), next = { ...t, [k]: v };
      const date = new RegExp(`^${datePattern}$`);
      const ok = ["start", "end", "result"].includes(k) ? date.test(v) && num(next.start) <= num(next.end) && num(next.end) <= num(next.result)
        : k === "weight" ? /^\d{1,3}$/.test(v) && +v <= 100 : k === "time" ? /^\d{2}:\d{2}$/.test(v) : v !== "";
      if (!ok) { el.value = t[k]; alert("That value is not valid."); return; }
      t[k] = k === "weight" ? +v : v;
      store(d);
    }
  });
  document.addEventListener("click", e => {
    if (e.target.closest(".sidebar [data-route]")) ui.adding = false;
  }, true);

  document.addEventListener("submit", e => {
    if (e.target.id !== "ex-term") return;
    e.preventDefault();
    e.stopPropagation();
    const f = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
    const [start, end, result] = ["start", "end", "result"].map(k => `${f[k + "D"]} ${f[k + "M"]} ${f[k + "Y"]}`);
    const d = data();
    const error = num(end) < num(start) || num(result) < num(end) ? "Dates must be in order: start, end, result."
      : d.terms.some(t => t.fac === f.fac && t.year === f.year && t.no === +f.no) ? "This term number already exists for the faculty and session." : "";
    if (error) { e.target.querySelector(".ex-error").textContent = error; return; }
    d.terms.push({ id: `T${Date.now()}`, fac: f.fac, year: f.year, no: +f.no, name: f.name, weight: +f.weight, type: f.type, time: f.time, entry: "Enabled", start, end, result });
    store(d);
    Object.assign(ui, { fac: f.fac, year: f.year, adding: false });
    go(SETUP);
  }, true);

  document.addEventListener("input", e => {
    const form = e.target.closest("#ex-term");
    if (form) form.querySelector("[type=submit]").disabled = !(form.no.value && form.elements.name.value.trim());
    if (e.target.id !== "ex-q") return;
    ui.q = e.target.value;
    document.getElementById("ex-cards").innerHTML = cards();
  });
})();
