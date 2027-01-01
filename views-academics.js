// Academic Views: Teaching, Exams, Marks & Results (Nepal NEB/SEE GPA grading)
window.VIEWS = window.VIEWS || {};

window.VIEWS["teaching-routine"] = function () {
  const s = window.STATE;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Daily Class Routine</h2>
          <p class="card-subtitle">Morning (+2 Science/Mgmt) and Day Shift (Secondary) schedules.</p>
        </div>
        <button class="btn btn-secondary no-print" onclick="window.print()">${icon("printer")} Print Routine</button>
      </div>
      ${s.routineToday.map(grp => `
        <div class="routine-group-title">${esc(grp.group)}</div>
        <div tabindex="0" role="region" aria-label="${esc(grp.group)}" class="table-wrapper" style="margin-bottom:14px">
          <table class="data-table stack-mobile">
            <thead><tr><th>Time</th><th>Class</th><th>Subject</th><th>Room</th></tr></thead>
            <tbody>
              ${grp.rows.map(r => `
                <tr><th>${esc(r.time)}</th><td data-label="Class">${esc(r.grade)}</td><td data-label="Subject">${esc(r.subject)}</td><td data-label="Room">${esc(r.room)}</td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `).join("")}
    </div>
  `;
};

window.VIEWS["teaching-homework"] = function () {
  const s = window.STATE;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Homework &amp; Assignments</h2>
          <p class="card-subtitle">Active homework across classes with submission progress.</p>
        </div>
        <button class="btn btn-primary" data-action="open-add-homework">${icon("plus")} Assign Homework</button>
      </div>
      <div class="list-stack">
        ${s.homework.map(hw => {
          const pct = Math.round((hw.submitted / Math.max(hw.total, 1)) * 100);
          return `
            <div class="list-item" style="align-items:flex-start;flex-wrap:wrap">
              <span class="card-icon">${icon("clipboard-check")}</span>
              <div class="list-item-body">
                <p class="list-item-title">${esc(hw.title)}</p>
                <p class="list-item-sub">${esc(hw.grade)} · ${esc(hw.subject)} · Due ${esc(hw.due)}</p>
              </div>
              <div style="min-width:130px;text-align:right">
                <span class="badge badge-emerald">${hw.submitted}/${hw.total} submitted (${pct}%)</span>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
};

window.VIEWS["exams-routine"] = function () {
  const s = window.STATE;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Second Terminal Exam Routine — 2083</h2>
          <p class="card-subtitle">Starting Magh 4, 2083 across Morning and Day shifts.</p>
        </div>
        <button class="btn btn-secondary no-print" onclick="window.print()">${icon("printer")} Print</button>
      </div>
      <div tabindex="0" role="region" aria-label="Exam routine" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Date</th><th>Class</th><th>Subject</th><th>Time</th><th>Hall / Room</th></tr></thead>
          <tbody>
            ${s.examRoutine.map(ex => `
              <tr><th>${esc(ex.date)}</th><td data-label="Class">${esc(ex.grade)}</td><td data-label="Subject">${esc(ex.subject)}</td><td data-label="Time">${esc(ex.time)}</td><td data-label="Room">${esc(ex.room)}</td></tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.VIEWS["exams-admit-cards"] = function () {
  const all = window.STATE.students;
  const st = all.find(x => x.id === window.UI_FILTERS.admitStudent) || all[0];
  return `
    <div class="toolbar no-print">
      <select id="admit-student-sel" class="select input-inline" aria-label="Student">
        ${all.map(x => `<option value="${esc(x.id)}" ${x.id === st.id ? "selected" : ""}>${esc(x.name)} (${esc(x.grade)} ${esc(x.section)})</option>`).join("")}
      </select>
    </div>
    <div class="toolbar no-print" style="margin-bottom:4px">
      <p class="card-subtitle">Preview of printable Admit Card for Padmodaya Secondary School.</p>
      <button class="btn btn-primary" onclick="window.print()">${icon("printer")} Print Admit Card</button>
    </div>
    <div class="doc-paper">
      <div class="doc-header">
        <img src="assets/school-logo.jpg" alt="School crest" />
        <div>
          <h2>${esc(window.STATE.school.name)}</h2>
          <p>${esc(window.STATE.school.address)} · Second Terminal Examination 2083 B.S. — Admit Card</p>
        </div>
      </div>
      <div class="grid-2" style="gap:10px;font-size:0.9rem;margin-bottom:14px">
        <div><strong>Student Name:</strong> ${esc(st.name)}</div>
        <div><strong>Student ID:</strong> ${esc(st.id)}</div>
        <div><strong>Class &amp; Section:</strong> ${esc(st.grade)} ${esc(st.section)}</div>
        <div><strong>Roll Number:</strong> ${st.roll}</div>
        <div><strong>Exam Center:</strong> Padmodaya Main Hall A</div>
        <div><strong>Symbol No.:</strong> PSS-83-0${st.roll}</div>
      </div>
      <div class="info-banner">${icon("info")} Bring this admit card daily 15 minutes before exam start. Calculators allowed only for Science &amp; Mathematics.</div>
    </div>
  `;
};

window.VIEWS["marks-entry"] = function () {
  const s = window.STATE;
  const grade10 = s.students.filter(st => st.grade === "Grade 10");
  const subjects = ["English", "Nepali", "Math", "Science", "Social"];

  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Mark Entry — Grade 10 A (Second Terminal)</h2>
          <p class="card-subtitle">Edit any mark (0–100) and totals, percentages, and Nepal SEE grades recalculate live.</p>
        </div>
        <button class="btn btn-primary" data-route="marks-marksheets">${icon("printer")} View Marksheets</button>
      </div>
      <div tabindex="0" role="region" aria-label="Mark entry table" class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Student</th>
              ${subjects.map(sub => `<th style="text-align:center">${sub}</th>`).join("")}
              <th style="text-align:center">Total</th>
              <th style="text-align:center">Grade / GPA</th>
            </tr>
          </thead>
          <tbody>
            ${grade10.map(st => {
              const m = s.marks[st.id] || {};
              const g = overallResult(m);
              return `
                <tr>
                  <th>${esc(st.name)}<br><small style="font-weight:500;color:var(--text-muted)">Roll ${st.roll}</small></th>
                  ${subjects.map(sub => `
                    <td style="text-align:center">
                      <input type="number" class="input input-num" min="0" max="100" value="${m[sub] ?? ""}" data-action="edit-mark" data-student="${esc(st.id)}" data-subject="${sub}" aria-label="${sub} mark for ${esc(st.name)}" />
                    </td>
                  `).join("")}
                  <td style="text-align:center;font-weight:800">${g.total}/500</td>
                  <td style="text-align:center"><span class="badge ${g.grade === "NG" ? "badge-danger" : "badge-emerald"}">${g.grade}${g.gpa === "—" ? "" : ` (${g.gpa})`}</span></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.VIEWS["marks-marksheets"] = function () {
  const s = window.STATE;
  const grade10 = s.students.filter(st => st.grade === "Grade 10");
  const selectedId = window.UI_FILTERS.marksheetStudent || grade10[0]?.id;
  const st = grade10.find(x => x.id === selectedId) || grade10[0];
  const m = s.marks[st.id] || {};
  const rows = SUBJECTS.map(sub => m[sub] === undefined
    ? { sub, score: "—", grade: "—", gpa: "—" }
    : { sub, score: m[sub], grade: calcGrade(m[sub]).grade, gpa: m[sub] < 35 ? "—" : calcGrade(m[sub]).gpa.toFixed(1) });
  const res = overallResult(m);

  return `
    <div class="toolbar no-print" style="margin-bottom:4px">
      <div class="toolbar-group">
        <label class="field-label" for="marksheet-student-sel">Student:</label>
        <select id="marksheet-student-sel" class="select input-inline">
          ${grade10.map(x => `<option value="${esc(x.id)}" ${x.id === st.id ? "selected" : ""}>${esc(x.name)} (Roll ${x.roll})</option>`).join("")}
        </select>
      </div>
      <button class="btn btn-primary" onclick="window.print()">${icon("printer")} Print Grade Sheet</button>
    </div>

    <div class="doc-paper">
      <div class="doc-header">
        <img src="assets/school-logo.jpg" alt="School crest" />
        <div>
          <h2>${esc(window.STATE.school.name)}</h2>
          <p>${esc(window.STATE.school.address)} · Second Terminal Grade Sheet (2083 B.S.)</p>
        </div>
      </div>
      <div class="grid-3" style="margin-bottom:14px;font-size:0.9rem">
        <div><strong>Student:</strong> ${esc(st.name)}</div>
        <div><strong>Class:</strong> ${esc(st.grade)} ${esc(st.section)}</div>
        <div><strong>Roll No.:</strong> ${st.roll}</div>
      </div>
      <div tabindex="0" role="region" aria-label="Grade sheet" class="table-wrapper" style="margin-bottom:14px">
        <table class="data-table">
          <thead><tr><th>Subject</th><th>Full Marks</th><th>Obtained</th><th>Grade</th><th>Grade Point</th></tr></thead>
          <tbody>
            ${rows.map(r => `
              <tr><th>${esc(r.sub)}</th><td>100</td><td>${r.score}</td><td><strong>${r.grade}</strong></td><td>${r.gpa}</td></tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="summary-grid">
        <div class="kpi-card"><div class="kpi-label">Total Obtained</div><div class="kpi-val">${res.total} / 500</div></div>
        <div class="kpi-card"><div class="kpi-label">Percentage</div><div class="kpi-val">${res.pct === null ? "—" : res.pct.toFixed(1) + "%"}</div></div>
        <div class="kpi-card"><div class="kpi-label">Final Grade / GPA</div><div class="kpi-val" style="color:var(--primary)">${res.grade} · ${res.gpa}</div></div>
      </div>
    </div>
  `;
};

window.VIEWS["marks-analysis"] = function () {
  const s = window.STATE;
  const grade10 = s.students.filter(st => st.grade === "Grade 10");
  const dist = { "A+": 0, A: 0, "B+": 0, B: 0, "C+": 0, C: 0, D: 0, NG: 0 };
  grade10.forEach(st => {
    const g = overallResult(s.marks[st.id]).grade;
    if (g in dist) dist[g]++;
  });

  return `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Result Analysis — Grade 10 A</h2>
        <span class="badge badge-emerald">${grade10.length} Students</span>
      </div>
      <div class="bar-list">
        ${Object.entries(dist).map(([g, cnt]) => `
          <div class="bar-row">
            <span class="bar-label">Grade ${g}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt / Math.max(grade10.length, 1)) * 100)}%"></div></div>
            <span class="bar-value">${cnt}</span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
};
