// Exams > Papers & Marking
(() => {
  const R = "exams-papers", SUBJ = ["Mathematics", "Computer Science", "English", "Nepali", "Science", "Social Studies"];
  const CLS = Array.from({ length: 10 }, (_, i) => String(i + 1)), SKILLS = ["Knowledge", "Understanding", "Application", "Higher ability"];
  const ui = { tab: "papers", form: null, edit: null, cls: "All", q: "" };
  const data = () => STATE.papers || {
    questions: [
      { id: "Q1", cls: "8", subject: "Mathematics", topic: "Percentage", skill: "Application", marks: 2, text: "A bag marked Rs 1,500 is sold at a 10% discount. Find the selling price.", ne: "", answer: "Rs 1,350 (discount Rs 150)" },
      { id: "Q2", cls: "6", subject: "Computer Science", topic: "Hardware", skill: "Knowledge", marks: 2, text: "Name two input devices.", ne: "", answer: "Any two, such as keyboard and mouse" },
      { id: "Q3", cls: "7", subject: "English", topic: "Tense", skill: "Understanding", marks: 1, text: "Change into the simple past: She walks to school.", ne: "", answer: "She walked to school." }
    ],
    grids: [{ id: "G1", name: "Class 8 Mathematics, quick check", cls: "8", subject: "Mathematics", marks: 2, minutes: 10, inUse: false }],
    papers: [], settings: { days: 90, months: 12 }
  };
  const save = d => { STATE.papers = d; saveState(STATE); };
  const go = () => { const b = document.body.appendChild(document.createElement("button")); b.dataset.route = R; b.click(); b.remove(); };
  const btn = (a, label, cls = "", extra = "") => `<button type="button" class="sd-btn ${cls}" data-pm="${a}" ${extra}>${label}</button>`;
  const head = (title, text, action = "") => `<div class="ad-head"><div><h2>${title}</h2><p class="sd-muted">${text}</p></div>${action}</div>`;
  const none = text => `<section class="sf-card pm-none sd-muted">${text}</section>`;
  const opts = (list, now) => list.map(x => `<option ${String(x) === String(now) ? "selected" : ""}>${x}</option>`).join("");
  const field = (label, control) => `<label class="ad-field"><span>${label}</span>${control}</label>`;
  const inp = (name, value = "", extra = "required") => `<input class="sd-btn" name="${name}" value="${esc(String(value))}" ${extra} />`;
  const sel = (name, list, now) => `<select class="sd-btn" name="${name}">${opts(list, now)}</select>`;
  const form = (kind, body, label) => `<form class="sf-card" data-pmform="${kind}"><div class="ad-grid">${body}</div><p class="ex-error" role="alert"></p><div class="ad-nav">${btn("back", "Cancel")}<button type="submit" class="sd-btn is-on">${label}</button></div></form>`;

  // pick questions whose marks add up to the full marks exactly
  const choose = (list, total) => {
    const sums = new Map([[0, []]]);
    for (const q of list) for (const [sum, set] of [...sums]) if (sum + q.marks <= total && !sums.has(sum + q.marks)) sums.set(sum + q.marks, [...set, q]);
    return sums.get(total);
  };

  const views = {
    papers(d) {
      if (ui.form === "paper") {
        const grids = d.grids.filter(g => g.inUse), terms = (STATE.exams?.terms || []).map(t => t.name);
        if (!grids.length) return head("Make a paper", "There is no grid in use yet.") + none(`Open ${btn("tab", "Exam grids", "", 'data-tab="grids"')} and press Start using.`);
        return head("Make a paper", "The app chooses questions that add up to the grid's full marks.") + form("paper",
          field("Grid (class and subject)", `<select class="sd-btn" name="grid">${grids.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select>`)
          + field("Exam", sel("exam", terms.length ? terms : ["FIRST TERMINAL EXAMINATION", "SECOND TERM EXAM"])) + field("Exam day", inp("day", "", 'type="date" required')) + field("Title", inp("title", "", 'placeholder="Optional"')), "Make the paper");
      }
      return head("Exam papers", "Papers that fit the exam grid, with an answer key. विशिष्टीकरण तालिकाअनुसारका प्रश्नपत्र।", btn("new-paper", "Make a paper", "is-on"))
        + (d.papers.map(p => `<section class="sf-card pm-sheet"><h3><span>${esc(p.title)}</span></h3><p class="sd-muted">${esc(p.day)} · Full marks ${p.marks} · ${p.minutes} minutes</p>
          <ol>${p.questions.map(q => `<li>${esc(q.text)} [${q.marks}]${q.ne ? `<br>${esc(q.ne)}` : ""}<details class="no-print"><summary>Answer</summary>${esc(q.answer)}</details></li>`).join("")}</ol>
          <div class="sd-bar no-print">${btn("print", "Print", "", `data-id="${p.id}"`)}${p.ready ? `<span class="ar-badge is-Approved">Ready for marking</span>` : btn("ready", "Paper is ready", "is-on", `data-id="${p.id}"`)}</div></section>`).join("")
          || none("No paper yet. A paper needs a grid in use and enough questions in the bank."));
    },
    questions(d) {
      if (ui.form === "question") {
        const q = d.questions.find(x => x.id === ui.edit) || { cls: "8", subject: "Mathematics", skill: "Knowledge", marks: 1 };
        const area = (name, label, req = "") => field(label, `<textarea class="sd-btn pm-area" name="${name}" ${req}>${esc(q[name] || "")}</textarea>`);
        return head("Write a question", "Write your own questions. Do not copy them from a textbook or an old paper.") + form("question",
          field("Class", sel("cls", CLS, q.cls)) + field("Subject", sel("subject", SUBJ, q.subject)) + field("Topic", inp("topic", q.topic || "")) + field("Skill level", sel("skill", SKILLS, q.skill))
          + field("Marks", inp("marks", q.marks, 'type="number" min="1" max="20" required')) + area("text", "Question", "required") + area("ne", "Question, Nepali") + area("answer", "Answer and marking scheme", "required"), "Save");
      }
      const list = d.questions.filter(q => (ui.cls === "All" || q.cls === ui.cls) && `${q.text} ${q.ne} ${q.topic} ${q.subject}`.toLowerCase().includes(ui.q.toLowerCase()));
      return head("Question bank", "Questions with answers and marking schemes, in English and Nepali.", btn("new-question", "Write a question", "is-on"))
        + `<div class="sf-card ar-bar"><select class="sd-btn" id="pm-cls" aria-label="Class">${opts(["All", ...CLS], ui.cls)}</select><input class="sd-btn ar-search" id="pm-q" placeholder="Search the words" aria-label="Search questions" value="${esc(ui.q)}" />${btn("search", "Search")}</div>
        <p class="sd-muted">${list.length} questions</p>` + list.map(q => `<section class="sf-card"><small class="sd-muted">Class ${q.cls} ${esc(q.subject)}, ${esc(q.topic)}. ${q.skill}, ${q.marks} marks</small><p>${esc(q.text)}${q.ne ? `<br>${esc(q.ne)}` : ""}</p>
          <details><summary>Answer and marking scheme</summary>${esc(q.answer)}</details><div class="sd-bar">${btn("edit", "Change", "", `data-id="${q.id}"`)}${btn("retire", "Retire", "", `data-id="${q.id}"`)}</div></section>`).join("");
    },
    grids(d) {
      if (ui.form === "grid") {
        const g = d.grids.find(x => x.id === ui.edit) || { cls: "10", subject: "Mathematics", marks: 75, minutes: 180, name: "" };
        return head("New grid", "The four skill levels must add up to the full marks.") + form("grid",
          field("Name", inp("name", g.name)) + field("Class", sel("cls", CLS, g.cls)) + field("Subject", sel("subject", SUBJ, g.subject)) + field("Full marks", inp("marks", g.marks, 'type="number" min="1" max="100" required'))
          + field("Minutes", inp("minutes", g.minutes, 'type="number" min="5" required')) + SKILLS.map((k, i) => field(k, inp(`s${i}`, g.skills?.[i] ?? 0, 'type="number" min="0" required'))).join(""), "Save");
      }
      return head("Exam grids", "No official grid is loaded. Compare with the Curriculum Development Centre document before an exam.", btn("new-grid", "New grid", "is-on"))
        + `<div class="st-grid">${d.grids.map(g => `<section class="sf-card"><span class="ar-badge ${g.inUse ? "is-Approved" : "is-Pending"}">${g.inUse ? "In use" : "Draft"}</span><h3><span>${esc(g.name)}</span></h3>
          <p class="sd-muted">Class ${g.cls}, ${esc(g.subject)}. ${g.marks} marks, ${g.minutes} minutes.</p><div class="sd-bar">${btn("use", g.inUse ? "Stop using" : "Start using", "is-on", `data-id="${g.id}"`)}${btn("copy", "Copy and change", "", `data-id="${g.id}"`)}</div></section>`).join("")}</div>`;
    },
    marking(d) {
      const ready = d.papers.filter(p => p.ready);
      return head("Marking", "Enter and confirm each mark. अन्तिम अंक शिक्षकले नै पक्का गर्नुहुन्छ।") + (ready.map(p => {
        const pupils = STATE.students.filter(s => s.grade === `Grade ${p.cls}`);
        return `<section class="sf-card"><h3><span>${esc(p.title)}</span><small>out of ${p.marks}</small></h3>${pupils.map(s => `<div class="sp-line"><span>${esc(s.name)}</span><input class="sd-btn ex-in" type="number" min="0" max="${p.marks}" step="0.5" data-pmmark="${s.id}" data-id="${p.id}" value="${p.scores?.[s.id] ?? ""}" aria-label="Mark for ${esc(s.name)}" /></div>`).join("") || `<p class="sd-muted">No students in Class ${p.cls}.</p>`}</section>`;
      }).join("") || none("No paper is ready. Open a paper under Papers and press Paper is ready."));
    },
    settings(d) {
      return head("Settings for papers and marking", "Photos, cost and AI help.") + `<section class="sf-card"><h3><span>AI help with written answers</span><small class="ar-badge is-Pending">Not connected</small></h3>
        <p class="sd-muted">This needs a secure online server. Never put an AI access key inside this app.</p></section>` + form("settings",
        field("Delete answer photos after, in days", inp("days", d.settings.days, 'type="number" min="1" required')) + field("Do not use a question again for, in months", inp("months", d.settings.months, 'type="number" min="0" required')), "Save");
    }
  };

  VIEWS[R] = () => `<div class="sd-page"><div class="ex-form"><div class="sd-bar no-print">${["papers", "questions", "grids", "marking", "settings"].map(t => btn("tab", t[0].toUpperCase() + t.slice(1), ui.tab === t ? "is-on" : "", `data-tab="${t}"`)).join("")}</div>${views[ui.tab](data())}</div></div>`;

  document.addEventListener("click", e => {
    if (e.target.closest(".sidebar [data-route]")) ui.form = null;
  }, true);
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-pm]");
    if (!b) return;
    const a = b.dataset.pm, d = data(), id = b.dataset.id;
    if (a === "tab") Object.assign(ui, { tab: b.dataset.tab, form: null });
    if (a === "back") ui.form = null;
    if (a.startsWith("new-")) Object.assign(ui, { form: a.slice(4), edit: null });
    if (a === "edit") Object.assign(ui, { form: "question", edit: id });
    if (a === "copy") Object.assign(ui, { form: "grid", edit: id });
    if (a === "retire") { if (!confirm("Retire this question?")) return; d.questions = d.questions.filter(q => q.id !== id); save(d); }
    if (a === "use") { const g = d.grids.find(x => x.id === id); g.inUse = !g.inUse; save(d); }
    if (a === "ready") { d.papers.find(p => p.id === id).ready = true; save(d); }
    if (a === "print") {
      const sheet = b.closest(".pm-sheet");
      sheet.classList.add("printing"); document.body.classList.add("pm-printing");
      print();
      sheet.classList.remove("printing"); document.body.classList.remove("pm-printing");
      return;
    }
    go();
  });
  document.addEventListener("submit", e => {
    const kind = e.target.dataset?.pmform;
    if (!kind) return;
    e.preventDefault();
    e.stopPropagation();
    const f = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()])), d = data();
    const fail = text => { e.target.querySelector(".ex-error").textContent = text; };
    if (kind === "question") {
      const q = { ...f, marks: +f.marks, id: ui.edit || `Q${Date.now()}` };
      d.questions = ui.edit ? d.questions.map(x => x.id === ui.edit ? q : x) : [q, ...d.questions];
    }
    if (kind === "grid") {
      const skills = [0, 1, 2, 3].map(i => +f[`s${i}`]), sum = skills.reduce((a, b) => a + b, 0);
      if (sum !== +f.marks) return fail(`The skill levels add up to ${sum}, not ${f.marks}.`);
      d.grids.push({ id: `G${Date.now()}`, name: f.name, cls: f.cls, subject: f.subject, marks: +f.marks, minutes: +f.minutes, skills, inUse: false });
    }
    if (kind === "paper") {
      const g = d.grids.find(x => x.id === f.grid), day = Date.parse(f.day), gap = d.settings.months * 30 * 86400000;
      const recent = new Set(d.papers.filter(p => Math.abs(Date.parse(p.day) - day) < gap).flatMap(p => p.questions.map(q => q.id)));
      const questions = choose(d.questions.filter(q => q.cls === g.cls && q.subject === g.subject && !recent.has(q.id)), g.marks);
      if (!questions) return fail(`Not enough unused questions to make exactly ${g.marks} marks. Write more for Class ${g.cls} ${g.subject}.`);
      d.papers.unshift({ id: `P${Date.now()}`, title: f.title || `${f.exam}, ${g.subject}, Class ${g.cls}`, cls: g.cls, day: f.day, marks: g.marks, minutes: g.minutes, questions });
    }
    if (kind === "settings") d.settings = { days: +f.days, months: +f.months };
    save(d);
    ui.form = null;
    go();
  }, true);
  document.addEventListener("change", e => {
    if (e.target.id === "pm-cls") { ui.cls = e.target.value; go(); }
    const sid = e.target.dataset.pmmark;
    if (!sid) return;
    const d = data(), p = d.papers.find(x => x.id === e.target.dataset.id), v = e.target.value;
    if (v !== "" && (+v < 0 || +v > p.marks)) { e.target.value = p.scores?.[sid] ?? ""; return alert(`Enter 0 to ${p.marks}.`); }
    p.scores = { ...p.scores, [sid]: v === "" ? undefined : +v };
    save(d);
  });
  document.addEventListener("input", e => { if (e.target.id === "pm-q") ui.q = e.target.value; });
})();
