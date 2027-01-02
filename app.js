// Padmodaya Secondary School — App Controller, Router & Interactions
(function () {
  window.UI_FILTERS = {
    studentGrade: "All",
    studentQuery: "",
    marksheetStudent: null
  };

  let currentRoute = "home";
  const nextId = () => `PSS-${Math.max(1300, ...STATE.students.map(s => Number(s.id.split("-")[1]) || 0)) + 1}`;

  // Hydrate static icons declared with data-icon
  function hydrateIcons(root = document) {
    root.querySelectorAll("[data-icon]").forEach(el => {
      const name = el.getAttribute("data-icon");
      el.innerHTML = window.icon(name);
    });
  }

  // Toast notifications
  function toast(msg) {
    const region = document.getElementById("toast-region");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `${icon("check")} <span>${esc(msg)}</span>`;
    region.appendChild(el);
    setTimeout(() => { el.remove(); }, 3000);
  }

  // Render collapsible sidebar (native <details> accordions)
  function renderSidebar() {
    const nav = document.getElementById("sidebar-nav");
    const openGroups = new Set(
      Array.from(nav.querySelectorAll("details.nav-group[open]")).map(d => d.dataset.group)
    );

    const html = window.NAV_SECTIONS.map(sec => {
      if (sec.type === "link") {
        const active = currentRoute === sec.id ? "is-active" : "";
        return `
          <button type="button" class="nav-home-btn ${active}" data-route="${sec.id}">
            <span class="nav-icon">${icon(sec.icon)}</span>
            <span class="nav-label">${esc(sec.label)}</span>
          </button>
        `;
      }
      const hasActive = sec.items.some(i => i.id === currentRoute);
      const isOpen = hasActive || openGroups.has(sec.id);
      return `
        <details class="nav-group ${hasActive ? "has-active" : ""}" data-group="${sec.id}" ${isOpen ? "open" : ""}>
          <summary>
            <span class="nav-icon">${icon(sec.icon)}</span>
            <span class="nav-label">${esc(sec.label)}</span>
            <span class="nav-caret">${icon("chevron-down")}</span>
          </summary>
          <div class="nav-sublist">
            ${sec.items.map(item => `
              <button type="button" class="nav-sub-btn ${currentRoute === item.id ? "is-active" : ""}" data-route="${item.id}">
                <span class="nav-icon">${icon(item.icon)}</span>
                <span>${esc(item.label)}</span>
              </button>
            `).join("")}
          </div>
        </details>
      `;
    }).join("");

    nav.innerHTML = html;
  }

  // Update active profile display
  function renderProfileChip() {
    const p = STATE.profiles.find(x => x.id === STATE.activeProfileId) || STATE.profiles[0];
    document.getElementById("profile-avatar").textContent = p.initials;
    document.getElementById("profile-name").textContent = p.name;
    document.getElementById("profile-role").textContent = p.email;
  }

  // Sync bottom navigation active state
  function updateBottomNav() {
    const map = {
      "home": "home",
      "students-directory": "students-directory",
      "students-admissions": "students-directory",
      "attendance-student": "attendance-student",
      "attendance-staff": "attendance-student",
      "attendance-late": "attendance-student",
      "accounts-fees": "accounts-fees",
      "accounts-collect": "accounts-fees",
      "accounts-receipts": "accounts-fees"
    };
    const activeTarget = map[currentRoute] || "";
    document.querySelectorAll(".bottom-nav-item[data-route]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.route === activeTarget);
    });
  }

  // Navigate to a view
  function navigate(routeId, closeMobileDrawer = true) {
    currentRoute = routeId || "home";
    const meta = window.ROUTE_META[currentRoute] || { title: "Home", group: "Padmodaya · 2083 B.S." };
    document.getElementById("page-title").textContent = meta.title;
    document.getElementById("topbar-breadcrumb").textContent = currentRoute === "home" ? STATE.school.academicYear : meta.group;

    const main = document.getElementById("main-content");
    const renderer = window.VIEWS[currentRoute];
    main.innerHTML = renderer ? renderer() : window.renderModuleOverview(currentRoute);

    renderSidebar();
    updateBottomNav();

    // Update brand header text if renamed in School Setup
    const bn = document.querySelector(".brand-name");
    if (bn) bn.textContent = STATE.school.name;

    if (closeMobileDrawer) closeDrawer();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // Mobile sidebar drawer
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const menuOpenBtn = document.getElementById("menu-open");

  function openDrawer() {
    sidebar.classList.add("is-open");
    backdrop.hidden = false;
    menuOpenBtn.setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    sidebar.classList.remove("is-open");
    backdrop.hidden = true;
    menuOpenBtn.setAttribute("aria-expanded", "false");
  }

  // Native Modal Helpers
  const actionDialog = document.getElementById("action-dialog");
  const actionTitle = document.getElementById("action-dialog-title");
  const actionBody = document.getElementById("action-dialog-body");

  function openModal(title, htmlContent) {
    actionTitle.textContent = title;
    actionBody.innerHTML = htmlContent;
    if (!actionDialog.open) actionDialog.showModal();
  }

  // Search Palette
  const searchDialog = document.getElementById("search-dialog");
  const searchInput = document.getElementById("global-search-input");
  const searchResults = document.getElementById("global-search-results");

  function renderSearch(query) {
    const q = (query || "").trim().toLowerCase();
    const hits = [];

    // Menu pages
    Object.entries(window.ROUTE_META).forEach(([id, meta]) => {
      if (!q || meta.title.toLowerCase().includes(q) || meta.group.toLowerCase().includes(q)) {
        hits.push({ type: "route", id, title: meta.title, sub: `Page · ${meta.group}`, icon: "chevron-right" });
      }
    });

    // Students
    STATE.students.forEach(st => {
      if (q && (st.name.toLowerCase().includes(q) || st.id.toLowerCase().includes(q) || st.grade.toLowerCase().includes(q))) {
        hits.push({ type: "student", id: st.id, title: st.name, sub: `Student · ${st.grade} ${st.section} (${st.id})`, icon: "user" });
      }
    });

    // Notices
    STATE.notices.forEach(n => {
      if (q && n.title.toLowerCase().includes(q)) {
        hits.push({ type: "notice", id: n.id, title: n.title, sub: `Notice · ${n.date}`, icon: "megaphone" });
      }
    });

    searchResults.innerHTML = hits.slice(0, 12).map(h => `
      <button type="button" class="search-result-item" data-search-type="${h.type}" data-search-id="${esc(h.id)}">
        <span class="card-icon">${icon(h.icon)}</span>
        <span class="search-result-meta">
          <span class="search-result-title">${esc(h.title)}</span>
          <span class="search-result-sub">${esc(h.sub)}</span>
        </span>
      </button>
    `).join("") || `<p class="card-subtitle" style="padding:12px">No matches found for "${esc(query)}".</p>`;
  }

  // Chat Dialog
  const chatDialog = document.getElementById("chat-dialog");
  const chatMessages = document.getElementById("chat-messages");
  function renderChat() {
    chatMessages.innerHTML = STATE.chat.map(c => `
      <div class="chat-bubble ${c.out ? "is-out" : "is-in"}">
        <span class="chat-sender">${esc(c.sender)}</span>
        ${esc(c.text)}
      </div>
    `).join("");
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Profile Switcher Dialog
  const profileDialog = document.getElementById("profile-dialog");
  function openProfileSwitcher() {
    const body = document.getElementById("profile-dialog-body");
    body.innerHTML = `
      <p class="card-subtitle" style="margin-bottom:12px">Preview how the portal looks for different school roles:</p>
      ${STATE.profiles.map(p => `
        <button type="button" class="role-option ${p.id === STATE.activeProfileId ? "is-selected" : ""}" data-action="select-profile" data-id="${esc(p.id)}">
          <span class="profile-avatar">${esc(p.initials)}</span>
          <span style="flex:1;min-width:0">
            <strong style="display:block;font-size:0.92rem">${esc(p.name)}</strong>
            <span style="display:block;font-size:0.8rem;color:var(--text-muted)">${esc(p.role)}</span>
          </span>
          ${p.id === STATE.activeProfileId ? `<span class="badge badge-emerald">Active</span>` : ""}
        </button>
      `).join("")}
    `;
    profileDialog.showModal();
  }

  // Receipt Modal
  function showReceiptModal(receipt) {
    openModal(`Receipt ${receipt.no}`, `
      <div class="doc-paper">
        <div class="doc-header">
          <img src="${document.getElementById("brand-logo").src}" alt="School crest" />
          <div>
            <h2>${esc(STATE.school.name)}</h2>
            <p>${esc(STATE.school.address)} · Fee Payment Receipt</p>
          </div>
        </div>
        <div class="grid-2" style="gap:8px;font-size:0.9rem;margin-bottom:14px">
          <div><strong>Receipt No.:</strong> ${esc(receipt.no)}</div>
          <div><strong>Date:</strong> ${esc(receipt.date)}</div>
          <div><strong>Student:</strong> ${esc(receipt.studentName)}</div>
          <div><strong>Class:</strong> ${esc(receipt.grade)}</div>
          <div><strong>Payment Mode:</strong> ${esc(receipt.mode)}</div>
          <div><strong>Amount Paid:</strong> <strong style="color:var(--primary)">${formatNPR(receipt.amount)}</strong></div>
        </div>
        <p style="font-size:0.85rem;color:var(--text-secondary);margin:0"><strong>For:</strong> ${esc(receipt.note)}</p>
      </div>
      <div class="form-actions no-print">
        <button type="button" class="btn btn-secondary" data-dialog-close>Close</button>
        <button type="button" class="btn btn-primary" onclick="window.print()">${icon("printer")} Print Receipt</button>
      </div>
    `);
  }

  // Global Event Delegation (Clicks)
  document.addEventListener("click", e => {
    const closeBtn = e.target.closest("[data-dialog-close]");
    if (closeBtn) {
      const dlg = closeBtn.closest("dialog");
      if (dlg) dlg.close();
      if (!closeBtn.hasAttribute("data-route")) return;
      window.UI_FILTERS.feeStudent = closeBtn.dataset.pay || null;
    }

    const actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      const act = actionEl.dataset.action;
      if (act === "dismiss-setup") {
        e.stopPropagation();
        STATE.school.setupDismissed = true;
        saveState(STATE);
        navigate(currentRoute, false);
        return;
      }
      if (act === "select-profile") {
        STATE.activeProfileId = actionEl.dataset.id;
        saveState(STATE);
        renderProfileChip();
        profileDialog.close();
        navigate(currentRoute, false);
        toast("Switched active account view");
        return;
      }
      if (act === "set-student-att") {
        const key = "2083-09-16";
        STATE.attendance[key] = STATE.attendance[key] || {};
        STATE.attendance[key][actionEl.dataset.id] = actionEl.dataset.status;
        saveState(STATE);
        navigate("attendance-student", false);
        return;
      }
      if (act === "mark-all-present") {
        const key = "2083-09-16";
        STATE.attendance[key] = {};
        STATE.students.forEach(st => { STATE.attendance[key][st.id] = "Present"; });
        saveState(STATE);
        navigate("attendance-student", false);
        toast("All students marked Present");
        return;
      }
      if (act === "save-attendance-toast") {
        saveState(STATE);
        toast("Attendance register saved locally");
        return;
      }
      if (act === "set-staff-att") {
        const st = STATE.staff.find(x => x.id === actionEl.dataset.id);
        if (st) {
          st.status = actionEl.dataset.status;
          saveState(STATE);
          navigate("attendance-staff", false);
        }
        return;
      }
      if (act === "print-receipt") {
        const r = STATE.receipts.find(x => x.no === actionEl.dataset.no);
        if (r) showReceiptModal(r);
        return;
      }
      if (act === "reverse-receipt") {
        const no = actionEl.dataset.no;
        const r = STATE.receipts.find(x => x.no === no);
        if (!r) return;
        const st = STATE.students.find(x => x.id === r.studentId);
        if (!confirm(`Reverse receipt ${no}?`)) return;
        if (st) st.due += r.applied ?? r.amount;
        STATE.lastReceiptNo = Math.max(STATE.lastReceiptNo || 0, Number(no.split("-").pop()));
        STATE.receipts = STATE.receipts.filter(x => x.no !== no);
        saveState(STATE);
        navigate("accounts-receipts", false);
        toast(`Reversed receipt ${no}`);
        return;
      }
      if (act === "show-qr") {
        openModal("How Parents Pay — Bank & Wallet QR", `
          <div style="text-align:center">
            <div class="qr-box">${icon("qr-code")}</div>
            <h3 style="margin:14px 0 4px">${esc(STATE.school.name)}</h3>
            <p class="card-subtitle">Fonepay / ConnectIPS / eSewa / Khalti</p>
            <div class="info-banner" style="margin-top:14px;text-align:left">${icon("landmark")} <div><strong>Sample Account:</strong> Rastriya Banijya Bank · Ramshah Path Branch<br><small>A/C No.: 123000456789001 (Placeholder — replace with school QR image)</small></div></div>
          </div>
          <div class="form-actions"><button type="button" class="btn btn-primary" data-dialog-close>Done</button></div>
        `);
        return;
      }
      if (act === "show-reminders") {
        const owed = STATE.students.filter(st => st.due > 0);
        const sampleMsg = owed.length
          ? `Namaste ${owed[0].guardian}, gentle reminder from ${STATE.school.name} that ${owed[0].name} (${owed[0].grade}) has a pending fee balance of ${formatNPR(owed[0].due)}. You can pay at the accounts desk or via the school Fonepay QR. Thank you!`
          : "All students are cleared for this month!";
        openModal("Fee Payment Reminders", `
          <p class="card-subtitle" style="margin-bottom:10px">${owed.length} students have pending dues. Ready-to-send parent message:</p>
          <textarea id="reminder-text" class="textarea" rows="4">${esc(sampleMsg)}</textarea>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" data-dialog-close>Close</button>
            <button type="button" class="btn btn-primary" data-action="copy-reminder">${icon("copy")} Copy Message</button>
          </div>
        `);
        return;
      }
      if (act === "copy-reminder") {
        const txt = document.getElementById("reminder-text")?.value || "";
        navigator.clipboard?.writeText(txt).catch(() => {});
        toast("Reminder message copied!");
        return;
      }
      if (act === "fee-info") {
        const topic = actionEl.dataset.topic || "Fee Module";
        openModal(topic, `
          <p style="margin-top:0;color:var(--text-secondary)">This section of your Fees Hub (<strong>${esc(topic)}</strong>) is ready to configure with your school's exact rules in Version 2 (such as custom fee heads, sibling discount percentages, or bank statement CSV matching).</p>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" data-dialog-close>Close</button>
            <button type="button" class="btn btn-primary" data-route="accounts-collect" data-dialog-close>Go to Collect Fee</button>
          </div>
        `);
        return;
      }
      if (act === "view-notice") {
        const n = STATE.notices.find(x => x.id === actionEl.dataset.id);
        if (n) {
          openModal(n.title, `
            <p class="card-subtitle" style="margin-bottom:12px">${esc(n.audience)} · ${esc(n.date)}</p>
            <p style="margin:0;line-height:1.6">${esc(n.body)}</p>
            <div class="form-actions"><button type="button" class="btn btn-primary" data-dialog-close>Close</button></div>
          `);
        }
        return;
      }
      if (act === "open-add-student") {
        openModal("Add New Student", `
          <form id="add-student-form">
            <div class="form-grid">
              <label class="field form-span-2"><span class="field-label">Full Name</span><input class="input" name="name" required placeholder="e.g. Aayusha Bhandari" /></label>
              <label class="field"><span class="field-label">Class</span>
                <select class="select" name="grade">${STATE.classes.map(c => `<option>${esc(c.name)}</option>`).join("")}</select>
              </label>
              <label class="field"><span class="field-label">Section</span>
                <select class="select" name="section"><option>A</option><option>B</option><option>C</option></select>
              </label>
              <label class="field"><span class="field-label">Guardian Name</span><input class="input" name="guardian" required placeholder="Parent / Guardian name" /></label>
              <label class="field"><span class="field-label">Phone Number</span><input class="input" name="phone" required pattern="[0-9+\\- ]{7,15}" title="Numbers only, 7–15 digits" placeholder="98XXXXXXXX" /></label>
              <label class="field"><span class="field-label">Scholarship</span>
                <select class="select" name="scholarship"><option>None</option><option>Merit 25%</option><option>Merit 50%</option><option>Sibling 10%</option><option>Staff Child</option></select>
              </label>
              <label class="field"><span class="field-label">Opening Due (Rs.)</span><input class="input" type="number" name="due" value="0" min="0" /></label>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button>
              <button type="submit" class="btn btn-primary">${icon("plus")} Add Student</button>
            </div>
          </form>
        `);
        return;
      }
      if (act.startsWith("sf-")) {
        const st = STATE.students.find(x => x.id === actionEl.dataset.id);
        if (act === "sf-back") window.SD_PROFILE = null;
        if (act === "sf-tab") window.SD_TAB = actionEl.dataset.tab;
        if (act === "sf-discipline") { openDiscipline(st.id); return; }
        if (act === "sf-note") {
          const note = true;
          openModal(note ? "Behaviour note" : "Send home or suspend", `<form id="sf-form" data-id="${esc(st.id)}" data-list="${note ? "behaviour" : "discipline"}">
            ${note ? "" : `<label class="field"><span class="field-label">Action</span><select class="select" name="kind"><option>Sent home</option><option>Suspended</option></select></label>`}
            <label class="field"><span class="field-label">${note ? "Note" : "Reason"}</span><textarea class="textarea" name="text" rows="3" required></textarea></label>
            <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Save</button></div></form>`);
          return;
        }
        navigate("students-directory", false);
        return;
      }
      if (act === "view-student" || act.startsWith("sp-")) {
        const st = STATE.students.find(x => x.id === actionEl.dataset.id);
        const show = () => {
          openModal(st.name, studentPanel(st));
          actionBody.scrollTop = actionDialog.scrollTop = 0;
        };
        if (!st) return;
        if (act === "sp-full") {
          window.SD_PROFILE = st.id;
          window.SD_TAB = "Overview";
          actionDialog.close();
          actionDialog.classList.remove("is-drawer", "is-student");
          navigate("students-directory", false);
          window.scrollTo(0, 0);
          return;
        }
        if (act === "view-student" && window.SD_PROFILE) { actionDialog.close(); return; }
        if (act === "sp-copy") {
          (navigator.clipboard ? navigator.clipboard.writeText(st.id) : Promise.reject())
            .then(() => toast("Copied"), () => toast(`Could not copy. ID: ${st.id}`));
          return;
        }
        if (act === "sp-idcard") {
          openModal("ID card", `<div class="doc-paper" style="text-align:center;color:#111;background:#fff"><h2>${esc(STATE.school.name)}</h2>
            <p>Student Identity Card · Session 2083</p><h3>${esc(st.name)}</h3><p>${esc(st.grade)} ${esc(st.section)} · Roll ${st.roll || "—"}</p><p>Reg ${esc(st.id)}</p></div>
            <div class="form-actions no-print"><button type="button" class="sd-btn" data-action="view-student" data-id="${esc(st.id)}">Back</button>
            <button type="button" class="sd-btn is-on" onclick="window.print()">Print</button></div>`);
          return;
        }
        if (act === "sp-edit") {
          openModal("Edit details", `<form id="sp-form" data-id="${esc(st.id)}"><div class="form-grid">
            ${STUDENT_FIELDS.map(([k, label]) => `<label class="field"><span class="field-label">${label}</span><input class="input" name="${k}" value="${esc(st[k] || "")}" /></label>`).join("")}
            </div><div class="form-actions"><button type="button" class="sd-btn" data-action="view-student" data-id="${esc(st.id)}">Cancel</button><button type="submit" class="sd-btn is-on">Save</button></div></form>`);
          return;
        }
        if (act === "sp-status" || act === "sp-past") {
          const want = act === "sp-past" ? "Past" : "Disabled";
          if (st.status !== want && !confirm(`Mark ${st.name} as ${want}?`)) return;
          st.status = st.status === want ? "Active" : want;
          saveState(STATE);
          navigate("students-directory", false);
          if (window.SD_PROFILE) return;
        }
        if (!actionDialog.classList.contains("is-drawer")) {
          actionDialog.classList.add("is-drawer", "is-student");
          actionDialog.addEventListener("close", () => actionDialog.classList.remove("is-drawer", "is-student", "is-full"), { once: true });
        }
        show();
        return;
      }
      if (act === "open-add-notice") {
        openModal("Post New Notice", `
          <form id="add-notice-form">
            <div class="form-grid">
              <label class="field form-span-2"><span class="field-label">Notice Title</span><input class="input" name="title" required placeholder="e.g. Sports Week Schedule" /></label>
              <label class="field form-span-2"><span class="field-label">Audience</span>
                <select class="select" name="audience"><option>All Students & Parents</option><option>All Staff & Students</option><option>Grade 10 Parents</option><option>Teaching Staff</option></select>
              </label>
              <label class="field form-span-2"><span class="field-label">Message</span><textarea class="textarea" name="body" rows="4" required placeholder="Write notice details…"></textarea></label>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button>
              <button type="submit" class="btn btn-primary">${icon("megaphone")} Publish Notice</button>
            </div>
          </form>
        `);
        return;
      }
      if (act === "open-add-inquiry") {
        openModal("New Admission Inquiry", `
          <form id="add-inquiry-form">
            <div class="form-grid">
              <label class="field form-span-2"><span class="field-label">Applicant Name</span><input class="input" name="name" required /></label>
              <label class="field"><span class="field-label">Applying For</span>
                <select class="select" name="targetGrade">${STATE.classes.map(c => `<option>${esc(c.name)}</option>`).join("")}</select>
              </label>
              <label class="field"><span class="field-label">Guardian Phone</span><input class="input" name="phone" required pattern="[0-9+\\- ]{7,15}" title="Numbers only, 7–15 digits" placeholder="98XXXXXXXX" /></label>
              <label class="field form-span-2"><span class="field-label">Guardian Name</span><input class="input" name="guardian" required /></label>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button>
              <button type="submit" class="btn btn-primary">Save Inquiry</button>
            </div>
          </form>
        `);
        return;
      }
      if (act.startsWith("adm-")) {
        const ADM = window.ADM;
        if (act === "adm-open") Object.assign(ADM, { open: true, step: 0, data: {} });
        if (act === "adm-close") {
          if (Object.keys(ADM.data).length && !confirm("Leave the form? What you typed will be lost.")) return;
          Object.assign(ADM, { open: false, data: {} });
        }
        if (act === "adm-prev") { keepAdmission(); ADM.step--; }
        navigate("students-admissions", false);
        return;
      }
      if (act.startsWith("ar-")) {
        const ui = window.AR, ds = actionEl.dataset;
        const a = STATE.admissions.find(x => x.id === ds.id);
        if (act === "ar-copy") {
          (navigator.clipboard ? navigator.clipboard.writeText(ds.link) : Promise.reject())
            .then(() => toast("Link copied"), () => toast("Could not copy. Select the link and copy it"));
          return;
        }
        if (act === "ar-open") {
          const r = admRow(a);
          openModal(r.name, `${AR_COLS.slice(1).map(([k, t]) => `<p><strong>${t}:</strong> ${esc(r[k])}</p>`).join("")}
            <p><strong>Guardian:</strong> ${esc(a.guardian || "—")}</p>
            ${r.status === "Approved" ? "" : `<div class="form-actions">${r.status === "Pending" ? `<button type="button" class="btn btn-secondary" data-action="ar-decline" data-id="${esc(a.id)}">Decline</button>` : ""}
            <button type="button" class="btn btn-primary" data-action="enroll-inquiry" data-id="${esc(a.id)}">Approve and enroll</button></div>`}`);
          return;
        }
        if (act === "ar-columns") {
          openModal("Columns", AR_COLS.slice(1).map(([, t], i) => `<p><label><input type="checkbox" data-arcol="${i + 2}" ${ui.hide.includes(i + 2) ? "" : "checked"} /> ${t}</label></p>`).join(""));
          return;
        }
        if (act === "ar-decline") { a.status = "Declined"; saveState(STATE); actionDialog.close(); toast("Application declined"); }
        if (act === "ar-tab") ui.tab = ds.tab;
        if (act === "ar-page") ui.page = Number(ds.page);
        if (act === "ar-sort") { ui.dir = ui.key === ds.key ? -ui.dir : 1; ui.key = ds.key; ui.page = 1; }
        navigate("students-admissions", false);
        return;
      }
      if (act.startsWith("bh-")) {
        const ui = window.BH, st = STATE.students.find(x => x.id === (actionEl.dataset.id || ui.id));
        if (act === "bh-pick") ui.id = st.id;
        if (act === "bh-add") {
          openModal(`Add log: ${st.name}`, `<form id="bh-form"><div class="form-grid">
            <label class="field"><span class="field-label">Type</span><select class="select" name="type"><option>Praise</option><option>Concern</option><option>Incident</option></select></label>
            <label class="field form-span-2"><span class="field-label">What happened?</span><textarea class="textarea" name="text" rows="3" required></textarea></label>
            <label class="field form-span-2"><span class="field-label">Action taken (optional)</span><input class="input" name="taken" /></label></div>
            <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Save</button></div></form>`);
          return;
        }
        if (act === "bh-del") {
          if (!confirm("Delete this log?")) return;
          st.behaviour.splice(Number(actionEl.dataset.i), 1);
          saveState(STATE);
        }
        navigate(window.BEH_ROUTE, false);
        return;
      }
      if (act.startsWith("dc-")) {
        if (act === "dc-new") { openDiscipline(); return; }
        const r = discList().find(x => x.id === actionEl.dataset.id);
        if (act === "dc-open") {
          const btn = (status, label, cls) => `<button type="button" class="btn ${cls}" data-action="dc-set" data-id="${esc(r.id)}" data-status="${status}">${label}</button>`;
          openModal(discStudent(r.studentId).name, `<p>${esc(discText(r))}</p><p>${esc(r.note || "No note.")}</p><p><strong>Status:</strong> ${esc(r.status)}</p>
            <div class="form-actions">${r.status === "Waiting" ? btn("Rejected", "Reject", "btn-secondary") + btn("Active", "Approve", "btn-primary")
              : r.status === "Active" ? btn("Cancelled", "Cancel action", "btn-secondary") + btn("Ended", "Student is back", "btn-primary") : ""}</div>`);
          return;
        }
        STATE.discipline = discList().map(x => x.id === r.id ? { ...x, status: actionEl.dataset.status } : x);
        saveState(STATE);
        actionDialog.close();
        navigate("students-discipline", false);
        toast("Updated");
        return;
      }
      if (act.startsWith("lg-")) {
        const ui = window.LG;
        if (act === "lg-print") { window.print(); return; }
        if (act === "lg-reset") {
          const ids = actionEl.dataset.id ? [actionEl.dataset.id] : ui.sel;
          const who = ids.length === 1 ? STATE.students.find(x => x.id === ids[0]).name : `${ids.length} students`;
          openModal("Reset password", `<p>Record a password reset request for <strong>${esc(who)}</strong>?</p>
            <p>No password is changed. This app has no secure login yet.</p>
            <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button>
            <button type="button" class="btn btn-primary" data-action="lg-reset-ok" data-ids="${esc(ids.join(","))}">Record request</button></div>`);
          return;
        }
        if (act === "lg-reset-ok") {
          const ids = actionEl.dataset.ids.split(",");
          STATE.students.filter(x => ids.includes(x.id)).forEach(x => { x.pwReset = "Poush 16, 2083"; });
          ui.sel = [];
          saveState(STATE);
          actionDialog.close();
          toast("Request recorded. Password not changed");
        }
        if (act === "lg-sort") { const k = actionEl.dataset.key; ui.dir = ui.key === k ? -ui.dir : 1; ui.key = k; }
        if (act === "lg-off" || act === "lg-on") {
          if (act === "lg-off" && !confirm(`Switch off ${ui.sel.length} account(s)?`)) return;
          STATE.students.filter(x => ui.sel.includes(x.id)).forEach(x => { x.loginOff = act === "lg-off"; });
          ui.sel = [];
          saveState(STATE);
        }
        navigate(window.LG_ROUTE, false);
        return;
      }
      if (act.startsWith("stf-")) {
        const p = sfList().find(x => x.id === actionEl.dataset.id);
        if (act === "stf-group") window.SF.group = actionEl.dataset.group;
        const d = window.SF_DRAFT;
        if (act === "stf-open") { window.SF_PERSON = p.id; window.SF_DRAFT = null; navigate(window.SF_ROUTE, false); window.scrollTo(0, 0); return; }
        if (act === "stf-back") { window.SF_PERSON = null; window.SF_DRAFT = null; }
        if (act === "stf-role") { d.role = actionEl.dataset.role; d.changed = true; }
        if (act === "stf-class") {
          const c = actionEl.dataset.class;
          d.classOf = d.classOf.includes(c) ? d.classOf.filter(x => x !== c) : [...d.classOf, c];
          d.changed = true;
        }
        if (act === "stf-cancel") window.SF_DRAFT = null;
        if (act === "stf-save") {
          sfUpdate(p.id, { role: d.role, classes: d.classOf.map(c => `Class ${c}`).join(", ") });
          window.SF_DRAFT = null;
          saveState(STATE);
          toast("Role saved");
        }
        if (act === "stf-soon") { toast("This needs a secure login, which is not set up yet"); return; }
        if (act === "stf-stop" && e.detail !== 0) { toast("Press and hold the button to stop the account"); return; }
        if (act === "stf-stop" || act === "stf-restore") {
          if (act === "stf-stop" && !confirm(`Stop the account of ${p.name}?`)) return;
          sfUpdate(p.id, { stopped: act === "stf-stop" });
          saveState(STATE);
        }
        if (act === "stf-add" || act === "stf-edit") {
          const v = p || { name: "", mobile: "", role: "Teacher", classes: "" };
          openModal(p ? "Edit staff" : "Add staff", `<form id="stf-form" data-id="${p ? esc(p.id) : ""}"><div class="form-grid">
            <label class="field form-span-2"><span class="field-label">Full name</span><input class="input" name="name" required pattern=".*\\S.*" value="${esc(v.name)}" /></label>
            <label class="field"><span class="field-label">Mobile</span><input class="input" name="mobile" required pattern="[0-9+\\- ]{7,15}" value="${esc(v.mobile)}" /></label>
            <label class="field"><span class="field-label">Role</span><select class="select" name="role">${Object.keys(SF_ROLES).map(r => `<option ${r === v.role ? "selected" : ""}>${r}</option>`).join("")}</select></label>
            <label class="field form-span-2"><span class="field-label">Classes (separate with commas)</span><input class="input" name="classes" value="${esc(v.classes)}" /></label></div>
            <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Save</button></div></form>`);
          return;
        }
        if (act === "stf-remove") {
          if (!confirm(`Remove ${p.name} from the staff list?`)) return;
          STATE.staffList = sfList().filter(x => x.id !== p.id);
          saveState(STATE);
          actionDialog.close();
          toast("Removed");
        }
        const y = window.scrollY;
        navigate(window.SF_ROUTE, false);
        if (act === "stf-role" || act === "stf-class") window.scrollTo(0, y);
        return;
      }
      if (act === "enroll-inquiry") {
        const a = STATE.admissions.find(x => x.id === actionEl.dataset.id);
        if (!a) return;
        const newId = nextId();
        STATE.students.unshift({
          id: newId, name: a.name, grade: a.targetGrade, section: "A",
          roll: Math.max(0, ...STATE.students.filter(s => s.grade === a.targetGrade && s.section === "A").map(s => s.roll)) + 1, gender: "—", guardian: a.guardian,
          phone: a.phone, due: 0, status: "Active", scholarship: "None"
        });
        const { group, targetGrade, name, files, ...details } = a.details || {};
        Object.assign(STATE.students[0], details);
        a.status = "Approved";
        actionDialog.close();
        saveState(STATE);
        navigate("students-admissions", false);
        toast(`${a.name} enrolled as ${newId}!`);
        return;
      }
      if (act === "open-add-homework") {
        openModal("Assign Homework", `
          <form id="add-homework-form">
            <div class="form-grid">
              <label class="field"><span class="field-label">Class</span><input class="input" name="grade" value="Grade 10 A" required /></label>
              <label class="field"><span class="field-label">Subject</span><input class="input" name="subject" value="Science & Technology" required /></label>
              <label class="field form-span-2"><span class="field-label">Homework Title</span><input class="input" name="title" required placeholder="Chapter 5 exercises" /></label>
              <label class="field form-span-2"><span class="field-label">Due Date</span><input class="input" name="due" value="Poush 20, 2083" required /></label>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button>
              <button type="submit" class="btn btn-primary">Assign</button>
            </div>
          </form>
        `);
        return;
      }
      if (act === "decide-leave") {
        const lv = STATE.leaveRequests.find(x => x.id === actionEl.dataset.id);
        if (lv) {
          lv.status = actionEl.dataset.status;
          const mine = STATE.myLeave.find(x => x.id === lv.id);
          if (mine) mine.status = lv.status;
          saveState(STATE);
          navigate("staff-leave-requests", false);
          toast(`Leave request ${lv.status.toLowerCase()}`);
        }
        return;
      }
      if (act === "book-move") {
        const b = STATE.books.find(x => x.id === actionEl.dataset.id);
        const delta = Number(actionEl.dataset.delta);
        if (b) {
          const next = b.available + delta;
          if (next < 0 || next > b.copies) {
            toast(delta < 0 ? "No copies left to issue" : "All copies already returned");
            return;
          }
          b.available = next;
          saveState(STATE);
          navigate(currentRoute, false);
          toast(delta < 0 ? `Issued 1 copy of ${b.title}` : `Returned 1 copy of ${b.title}`);
        }
        return;
      }
      if (act === "export-students-csv") {
        const rows = [["ID", "Name", "Grade", "Section", "Roll", "Guardian", "Phone", "Scholarship", "Due"]];
        STATE.students.forEach(st => rows.push([st.id, st.name, st.grade, st.section, st.roll, st.guardian, st.phone, st.scholarship, st.due]));
        const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "padmodaya-students-emis.csv";
        a.click();
        toast("Exported padmodaya-students-emis.csv");
        return;
      }
      if (act === "reset-demo") {
        if (!confirm("Erase all your changes and restore demo data?")) return;
        STATE = structuredClone(window.DEFAULT_DATA);
        saveState(STATE);
        renderProfileChip();
        navigate("home", false);
        toast("Demo data restored");
        return;
      }
      if (act === "open-search") {
        document.getElementById("search-open-btn").click();
        return;
      }
      if (act === "leave-page") {
        window.LEAVE_UI.page = Number(actionEl.dataset.page);
        navigate("my-leave", false);
        return;
      }
      if (act === "leave-sort") {
        const ui = window.LEAVE_UI, k = actionEl.dataset.key;
        ui.dir = ui.key === k ? -ui.dir : 1;
        ui.key = k;
        ui.page = 1;
        navigate("my-leave", false);
        return;
      }
      if (act === "open-apply-leave") {
        openModal("Apply for Leave", `
          <form id="apply-leave-form"><div class="form-grid">
            <label class="field form-span-2"><span class="field-label">Leave Type</span><select class="select" name="type"><option>Annual Leave (Casual Leave)</option><option>Sick Leave</option></select></label>
            <label class="field"><span class="field-label">Start Day</span><input class="input" type="number" name="day" min="1" max="32" required /></label>
            <label class="field"><span class="field-label">Month</span><select class="select" name="month">${BS_MONTHS.map(m => `<option ${m === "Poush" ? "selected" : ""}>${m}</option>`).join("")}</select></label>
            <label class="field"><span class="field-label">Year (B.S.)</span><input class="input" type="number" name="year" value="2083" min="2080" max="2090" required /></label>
            <label class="field"><span class="field-label">Number of Days</span><input class="input" type="number" name="days" value="1" min="1" max="60" required /></label>
            <label class="field form-span-2"><span class="field-label">Reason</span><textarea class="textarea" name="reason" rows="3" required></textarea></label>
          </div>
          <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Submit</button></div></form>`);
        return;
      }
      if (act === "ed-help") {
        toast(`No phone number saved yet for ${actionEl.dataset.name}`);
        return;
      }
      if (act === "open-ask-book") {
        openModal("Ask for a book", `
          <form id="ask-book-form"><div class="form-grid">
            <label class="field form-span-2"><span class="field-label">Book Name</span><input class="input" name="title" required pattern=".*\\S.*" /></label>
            <label class="field form-span-2"><span class="field-label">Author (optional)</span><input class="input" name="author" /></label>
          </div>
          <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Send</button></div></form>`);
        return;
      }
      if (act === "ct") {
        const ui = window.CANTEEN_UI, k = actionEl.dataset.k, v = actionEl.dataset.v;
        ui[k] = k === "table" ? !ui.table : k === "day" ? Number(v) : v;
        navigate("my-canteen", false);
        return;
      }
      if (act === "ct-qr") {
        const me = STATE.profiles.find(x => x.id === STATE.activeProfileId) || STATE.profiles[0];
        openModal("My QR", `<div style="text-align:center"><div class="qr-box">${icon("qr-code")}</div>
          <p><strong>${esc(me.name)}</strong></p><p class="card-subtitle">Sample picture only. The canteen cannot scan it yet.</p></div>`);
        return;
      }
      if (act === "ct-scan") {
        toast("Table QR scanning is not set up yet");
        return;
      }
      if (act === "store-ask" || act === "store-remove") {
        const list = STATE.storeRequests || [];
        if (act === "store-ask") list.unshift(actionEl.dataset.name);
        else list.splice(Number(actionEl.dataset.i), 1);
        STATE.storeRequests = list;
        saveState(STATE);
        navigate("my-store-things", false);
        toast(act === "store-ask" ? `Asked for ${actionEl.dataset.name}` : "Request removed");
        return;
      }
      if (act === "order-tab") {
        window.ORDER_UI.tab = actionEl.dataset.tab;
        navigate("my-orders", false);
        return;
      }
      if (act === "order-done") {
        const o = (STATE.myOrders || []).find(x => x.id === actionEl.dataset.id);
        if (o) { o.done = true; saveState(STATE); navigate("my-orders", false); toast("Order marked finished"); }
        return;
      }
      if (act === "open-ask-buy") {
        openModal("Ask to buy", `
          <form id="ask-buy-form"><div class="form-grid">
            <label class="field form-span-2"><span class="field-label">What do you need?</span><input class="input" name="item" required pattern=".*\\S.*" /></label>
            <label class="field"><span class="field-label">Type</span><select class="select" name="type"><option>Goods</option><option>Repair</option><option>Transport</option></select></label>
            <label class="field"><span class="field-label">Quantity</span><input class="input" type="number" name="qty" value="1" min="1" required /></label>
            <label class="field form-span-2"><span class="field-label">Note (optional)</span><textarea class="textarea" name="note" rows="3"></textarea></label>
          </div>
          <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Send</button></div></form>`);
        return;
      }
      if (act === "pay-sample") {
        const me = STATE.profiles.find(x => x.id === STATE.activeProfileId) || STATE.profiles[0];
        const row = (a, b) => `<tr><th>${a}</th><td style="text-align:right">${formatNPR(b)}</td></tr>`;
        openModal("Sample Payslip", `
          <div class="doc-paper">
            <h2>${esc(STATE.school.name)}</h2>
            <p><strong style="color:var(--danger)">SAMPLE ONLY: these are not real amounts</strong></p>
            <p>${esc(me.name)} · Payslip for Poush 2083</p>
            <table class="data-table"><tbody>
              ${row("Basic salary", 10000)}${row("Grade amount", 1000)}${row("Allowance", 2000)}
              ${row("Provident fund (deducted)", -1000)}${row("CIT (deducted)", -500)}${row("Tax (deducted)", -100)}
              ${row("<strong>Net pay</strong>", 11400)}
            </tbody></table>
          </div>
          <div class="form-actions no-print"><button type="button" class="btn btn-secondary" data-dialog-close>Close</button>
          <button type="button" class="btn btn-primary" onclick="window.print()">${icon("printer")} Print</button></div>`);
        return;
      }
      if (act === "open-pay-question") {
        openModal("Ask the pay office", `
          <form id="pay-question-form">
            <label class="field"><span class="field-label">Your question</span><textarea class="textarea" name="q" rows="4" required></textarea></label>
            <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>
          </form>`);
        return;
      }
      if (act === "pf-tab") {
        window.PROFILE_TAB = actionEl.dataset.tab;
        navigate("my-profile", false);
        return;
      }
      if (act === "pf-edit" || act === "pf-continue") {
        let i = Number(actionEl.dataset.i);
        if (act === "pf-continue") i = PROFILE_SECTIONS.findIndex(x => x[2].some(f => f[0] !== "*" && !profileValue(f)));
        if (i < 0) { toast("Your profile is complete"); return; }
        openModal(PROFILE_SECTIONS[i][0], `
          <form id="pf-form"><div class="form-grid">
            ${PROFILE_SECTIONS[i][2].filter(f => f[0] !== "*").map(f => `<label class="field form-span-2"><span class="field-label">${f}</span><input class="input" name="${f}" value="${esc(profileValue(f))}" /></label>`).join("")}
          </div>
          <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Save</button></div></form>`);
        return;
      }
      if (act === "pf-account") {
        const u = me();
        const field = (label, name, value, extra) => `<label class="field"><span class="field-label">${label}</span><input class="input" name="${name}" value="${esc(value)}" ${extra} /></label>`;
        openModal("Your account", `
          <p class="lb-muted">Photo, name, sign-in and password</p>
          <form id="pf-account-form">
            <section class="acc-box acc-photo">
              <div id="acc-preview">${accPhoto()}</div>
              <label class="acc-change"><b>Change photo</b><small>A clear picture of your face. It is saved at once.</small><input type="file" id="acc-photo-input" accept="image/*" /></label>
            </section>
            <section class="acc-box"><h3 class="card-title">Name</h3>${field("Full name", "name", u.name, 'required pattern=".*\\S.*"')}</section>
            <section class="acc-box"><h3 class="card-title">Sign-in</h3>
              <p class="lb-muted">Secure sign-in and email codes are not set up yet. These details are saved in this browser only.</p>
              ${field("Phone number", "phone", u.phone || "9800000001", 'required pattern="[0-9+\\- ]{7,15}"')}
              ${field("Email", "email", u.email, 'type="email" required')}
            </section>
            <section class="acc-box"><h3 class="card-title">Password</h3>
              <label class="field"><span class="field-label">New password</span>
                <span class="acc-pass"><input class="input" type="password" id="acc-pass" autocomplete="off" disabled /><button type="button" class="btn btn-secondary" disabled>Show</button></span></label>
              <small class="lb-muted">Locked until the app has a secure login.</small>
            </section>
            <div class="form-actions acc-foot"><button type="button" class="btn btn-secondary" data-dialog-close>Close</button><button type="submit" class="btn btn-primary" id="acc-save" disabled>Save</button></div>
          </form>`);
        actionDialog.classList.add("is-drawer");
        actionDialog.addEventListener("close", () => actionDialog.classList.remove("is-drawer"), { once: true });
        return;
      }
      if (act === "pf-dark") {
        STATE.darkLook = !STATE.darkLook;
        document.documentElement.classList.toggle("dark-look", STATE.darkLook);
        saveState(STATE);
        navigate("my-profile", false);
        return;
      }
      if (act === "pf-soon") {
        toast("This needs a secure login, which is not set up yet");
        return;
      }
      if (act === "help-open") {
        window.HELP_UI.open = actionEl.dataset.id;
        navigate("my-help", false);
        return;
      }
      if (act === "help-close") {
        STATE.helpQuestions = helpList().map(x => x.id === HELP_UI.open ? { ...x, status: "Closed" } : x);
        saveState(STATE);
        navigate("my-help", false);
        toast("Question closed");
        return;
      }
      if (act === "help-ask") {
        openModal("Ask for help", `
          <form id="help-ask-form"><div class="form-grid">
            <label class="field form-span-2"><span class="field-label">Kind of question</span><select class="select" name="topic"><option>How do I …?</option><option>Something is not working</option><option>I have an idea</option></select></label>
            <label class="field form-span-2"><span class="field-label">Your question</span><textarea class="textarea" name="text" rows="4" required></textarea></label>
          </div>
          <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Save</button></div></form>`);
        return;
      }
      if (act.startsWith("sd-")) {
        const ui = window.SD_UI, ds = actionEl.dataset;
        if (act === "sd-sort") { ui.dir = ui.key === ds.key ? -ui.dir : 1; ui.key = ds.key; ui.page = 1; }
        if (act === "sd-page") ui.page = Number(ds.page);
        if (act === "sd-issue") { ui.issue = ui.issue === ds.issue ? "" : ds.issue; ui.page = 1; }
        if (act === "sd-quick") ui.quick = !ui.quick;
        if (act === "sd-clear") {
          Object.assign(ui, { section: "All", issue: "", status: "Any", school: "All", session: false, page: 1 });
          Object.assign(window.UI_FILTERS, { studentGrade: "All", studentQuery: "" });
        }
        if (act === "sd-list" || act === "sd-grid") ui.grid = act === "sd-grid";
        if (act === "sd-past" || act === "sd-disabled") {
          const want = act === "sd-past" ? "Past" : "Disabled";
          ui.status = ui.status === want ? "Any" : want;
          ui.page = 1;
        }
        if (act === "sd-untag") { if (ds.tag === "school") ui.school = "All"; else ui.session = false; }
        if (act === "sd-template") {
          const a = document.createElement("a");
          a.href = "data:text/csv;charset=utf-8," + encodeURIComponent("Name,Grade,Section,Roll,Gender,Guardian,Phone\n");
          a.download = "students-template.csv";
          a.click();
          return;
        }
        if (act === "sd-columns") {
          openModal("Columns", ["Class", "Roll", "Gender", "Guardian", "Status"].map((c, i) =>
            `<p><label><input type="checkbox" data-col="${i + 2}" ${ui.hide.includes(i + 2) ? "" : "checked"} /> ${c}</label></p>`).join(""));
          return;
        }
        if (act === "sd-views") {
          openModal("Views", `<div class="form-actions"><button type="button" class="btn btn-secondary" data-action="sd-save">Save current filters</button>
            <button type="button" class="btn btn-primary" data-action="sd-load" ${STATE.sdView ? "" : "disabled"}>Open saved view</button></div>`);
          return;
        }
        if (act === "sd-save" || act === "sd-load") {
          if (act === "sd-save") {
            STATE.sdView = { ui: { ...ui }, filters: { ...window.UI_FILTERS } };
            saveState(STATE);
          } else {
            Object.assign(ui, STATE.sdView.ui, { page: 1 });
            Object.assign(window.UI_FILTERS, STATE.sdView.filters);
          }
          actionDialog.close();
          toast(act === "sd-save" ? "View saved" : "View opened");
        }
        navigate("students-directory", false);
        return;
      }
      if (act === "open-chat") {
        renderChat();
        chatDialog.showModal();
        return;
      }
    }

    const searchHit = e.target.closest("[data-search-type]");
    if (searchHit) {
      const t = searchHit.dataset.searchType;
      const id = searchHit.dataset.searchId;
      searchDialog.close();
      if (t === "route") navigate(id);
      else if (t === "student") {
        window.UI_FILTERS.studentQuery = id;
        navigate("students-directory");
      } else if (t === "notice") {
        navigate("comm-notices");
      }
      return;
    }

    const routeBtn = e.target.closest("[data-route]");
    if (routeBtn) {
      const dlg = routeBtn.closest("dialog");
      if (dlg && routeBtn.hasAttribute("data-dialog-close")) dlg.close();
      navigate(routeBtn.dataset.route);
    }
  });

  // Form submissions
  document.addEventListener("submit", e => {
    const form = e.target;
    const nextRoll = (g, sec) => Math.max(0, ...STATE.students.filter(s => s.grade === g && s.section === sec).map(s => s.roll)) + 1;
    if (form.id === "collect-fee-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const st = STATE.students.find(x => x.id === fd.get("studentId"));
      const amount = Number(fd.get("amount"));
      if (!st || amount <= 0) return;
      const applied = Math.min(st.due, amount);
      st.due -= applied;
      STATE.lastReceiptNo = Math.max(412, STATE.lastReceiptNo || 0, ...STATE.receipts.map(r => Number(r.no.split("-").pop()))) + 1;
      const rcp = {
        no: `RCP-2083-${String(STATE.lastReceiptNo).padStart(4, "0")}`,
        studentId: st.id,
        studentName: st.name,
        grade: `${st.grade} ${st.section}`,
        amount,
        applied,
        mode: fd.get("mode"),
        date: "Poush 16, 2083",
        note: fd.get("note") || "Fee payment"
      };
      STATE.receipts.unshift(rcp);
      saveState(STATE);
      navigate("accounts-receipts", false);
      showReceiptModal(rcp);
      toast(`Receipt ${rcp.no} saved!`);
    } else if (form.id === "add-student-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const st = {
        id: nextId(),
        name: fd.get("name"),
        grade: fd.get("grade"),
        section: fd.get("section"),
        roll: nextRoll(fd.get("grade"), fd.get("section")),
        gender: "—",
        guardian: fd.get("guardian"),
        phone: fd.get("phone"),
        due: Number(fd.get("due") || 0),
        status: "Active",
        scholarship: fd.get("scholarship")
      };
      STATE.students.unshift(st);
      saveState(STATE);
      actionDialog.close();
      navigate("students-directory", false);
      toast(`${st.name} added to directory`);
    } else if (form.id === "add-notice-form") {
      e.preventDefault();
      const fd = new FormData(form);
      STATE.notices.unshift({
        id: `N-${Date.now()}`,
        title: fd.get("title"),
        audience: fd.get("audience"),
        date: "Poush 16, 2083",
        body: fd.get("body")
      });
      saveState(STATE);
      actionDialog.close();
      navigate("comm-notices", false);
      toast("Notice published");
    } else if (form.id === "add-inquiry-form") {
      e.preventDefault();
      const fd = new FormData(form);
      STATE.admissions.unshift({
        id: `ADM-${Math.floor(200 + Math.random() * 700)}`,
        name: fd.get("name"),
        targetGrade: fd.get("targetGrade"),
        guardian: fd.get("guardian"),
        phone: fd.get("phone"),
        status: "Pending Review",
        date: "Poush 16"
      });
      saveState(STATE);
      actionDialog.close();
      navigate("students-admissions", false);
      toast("Admission inquiry saved");
    } else if (form.id === "add-homework-form") {
      e.preventDefault();
      const fd = new FormData(form);
      STATE.homework.unshift({
        id: `HW-${Date.now()}`,
        grade: fd.get("grade"),
        subject: fd.get("subject"),
        title: fd.get("title"),
        due: fd.get("due"),
        submitted: 0,
        total: 40
      });
      saveState(STATE);
      actionDialog.close();
      navigate("teaching-homework", false);
      toast("Homework assigned");
    } else if (form.id === "school-info-form") {
      e.preventDefault();
      const fd = new FormData(form);
      Object.assign(STATE.school, {
        name: fd.get("name"),
        address: fd.get("address"),
        phone: fd.get("phone"),
        email: fd.get("email"),
        academicYear: fd.get("academicYear"),
        emisCode: fd.get("emisCode")
      });
      saveState(STATE);
      navigate("setup-info", false);
      toast("School details updated");
    } else if (form.id === "apply-leave-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const me = STATE.profiles.find(x => x.id === STATE.activeProfileId) || STATE.profiles[0];
      const lv = {
        id: `ML-${Date.now()}`, type: fd.get("type"),
        date: `${fd.get("day")} ${fd.get("month")} ${fd.get("year")}`,
        days: Number(fd.get("days")), reason: fd.get("reason"), status: "Pending"
      };
      STATE.myLeave.unshift(lv);
      STATE.leaveRequests.unshift({ id: lv.id, staff: me.name, type: lv.type, dates: lv.date, days: lv.days, status: "Pending" });
      Object.assign(window.LEAVE_UI, { page: 1, key: "date", dir: -1 });
      saveState(STATE);
      actionDialog.close();
      navigate("my-leave", false);
      toast("Leave application sent");
    } else if (form.id === "ask-book-form") {
      e.preventDefault();
      const fd = new FormData(form);
      STATE.bookRequests = [{ title: fd.get("title").trim(), author: fd.get("author").trim() }, ...(STATE.bookRequests || [])];
      saveState(STATE);
      actionDialog.close();
      navigate("my-library-books", false);
      toast("Book request saved");
    } else if (form.id === "ask-buy-form") {
      e.preventDefault();
      const fd = new FormData(form);
      STATE.myOrders = [{
        id: `OR-${Date.now()}`, item: fd.get("item").trim(), type: fd.get("type"),
        qty: Number(fd.get("qty")), note: fd.get("note").trim(), date: "Poush 16, 2083", done: false
      }, ...(STATE.myOrders || [])];
      Object.assign(window.ORDER_UI, { tab: "Open", q: "" });
      saveState(STATE);
      actionDialog.close();
      navigate("my-orders", false);
      toast("Order saved");
    } else if (form.id === "pay-question-form") {
      e.preventDefault();
      const q = new FormData(form).get("q").trim();
      if (!q) return;
      STATE.payQuestions = [q, ...(STATE.payQuestions || [])];
      saveState(STATE);
      actionDialog.close();
      navigate("my-pay", false);
      toast("Question saved");
    } else if (form.id === "pf-form" || form.id === "pf-account-form") {
      e.preventDefault();
      const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
      if (form.id === "pf-form") STATE.myProfile = { ...(STATE.myProfile || {}), ...data };
      else Object.assign(me(), data);
      saveState(STATE);
      actionDialog.close();
      if (form.id === "pf-account-form") {
        document.getElementById("profile-name").textContent = data.name;
        document.getElementById("profile-role").textContent = data.email;
      }
      navigate("my-profile", false);
      toast("Profile saved");
    } else if (form.id === "help-ask-form" || form.id === "help-reply-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const text = fd.get(form.id === "help-ask-form" ? "text" : "reply").trim();
      if (!text) return;
      if (form.id === "help-ask-form") {
        const id = `H-${Date.now()}`;
        const when = new Date().toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
        STATE.helpQuestions = [{ id, text, topic: fd.get("topic"), by: me().name, when, status: "Open", replies: [] }, ...helpList()];
        window.HELP_UI.open = id;
        actionDialog.close();
      } else {
        STATE.helpQuestions = helpList().map(x => x.id === HELP_UI.open ? { ...x, replies: [...x.replies, text] } : x);
      }
      saveState(STATE);
      navigate("my-help", false);
      toast("Saved on this computer");
    } else if (form.id === "sp-form") {
      e.preventDefault();
      const st = STATE.students.find(x => x.id === form.dataset.id);
      const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
      if (data.phone && !/^[0-9+\- ]{7,15}$/.test(data.phone)) { toast("Guardian phone is not valid"); return; }
      Object.assign(st, data, { gender: data.gender || "—" });
      saveState(STATE);
      navigate("students-directory", false);
      if (window.SD_PROFILE) actionDialog.close();
      else openModal(st.name, studentPanel(st));
    } else if (form.id === "sf-form") {
      e.preventDefault();
      const st = STATE.students.find(x => x.id === form.dataset.id), fd = new FormData(form);
      const text = fd.get("text").trim();
      if (!text) return;
      const entry = `Poush 16, 2083 · ${fd.get("kind") ? fd.get("kind") + ": " : ""}${text}`;
      st[form.dataset.list] = [entry, ...(st[form.dataset.list] || [])];
      saveState(STATE);
      actionDialog.close();
      navigate("students-directory", false);
      toast("Saved");
    } else if (form.id === "adm-form") {
      e.preventDefault();
      keepAdmission();
      const ADM = window.ADM;
      if (ADM.step < 4) {
        ADM.step++;
        navigate("students-admissions", false);
        return;
      }
      const d = ADM.data;
      STATE.admissions.unshift({
        id: `ADM-${Date.now()}`, name: d.name, targetGrade: d.targetGrade, guardian: d.guardian, phone: d.phone,
        status: "Pending Review", date: "Poush 16", details: { ...d }
      });
      saveState(STATE);
      Object.assign(ADM, { open: false, step: 0, data: {} });
      navigate("students-admissions", false);
      toast("Application added to the request list");
    } else if (form.id === "ar-mail-form") {
      e.preventDefault();
      STATE.admMail = new FormData(form).get("text");
      saveState(STATE);
      toast("Saved");
    } else if (form.id === "bh-form") {
      e.preventDefault();
      const st = STATE.students.find(x => x.id === window.BH.id), fd = new FormData(form);
      const text = fd.get("text").trim(), taken = fd.get("taken").trim();
      if (!text) return;
      st.behaviour = [`Poush 16, 2083 · ${fd.get("type")}: ${text}${taken ? ` (Action: ${taken})` : ""}`, ...(st.behaviour || [])];
      saveState(STATE);
      actionDialog.close();
      navigate(window.BEH_ROUTE, false);
      toast("Log saved");
    } else if (form.id === "dc-form") {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const suspend = d.type === "Suspended";
      STATE.discipline = [{ ...d, id: `DC-${Date.now()}`, note: d.note.trim(), days: Number(d.days), date: "16 Poush 2083", by: me().name, status: suspend ? "Waiting" : "Active" }, ...discList()];
      saveState(STATE);
      actionDialog.close();
      navigate(window.SD_PROFILE && form.dataset.from === "profile" ? "students-directory" : "students-discipline", false);
      toast(suspend ? "Suspension request waits for a decision" : "Student marked as sent home");
    } else if (form.id === "stf-form") {
      e.preventDefault();
      const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
      const id = form.dataset.id;
      STATE.staffList = id ? sfList().map(x => x.id === id ? { ...x, ...d } : x) : [...sfList(), { ...d, id: `S-${Date.now()}` }];
      saveState(STATE);
      actionDialog.close();
      navigate(window.SF_ROUTE, false);
      toast("Saved");
    } else if (form.id === "sm-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const data = Object.fromEntries(["name", "mobile", "email", "address"].map(k => [k, fd.get(k).trim()]));
      sfUpdate(form.dataset.id, { ...data, faculties: fd.getAll("faculties") });
      saveState(STATE);
      navigate(window.SF_ROUTE, false);
      toast("Details saved");
    } else if (form.id === "chat-form") {
      e.preventDefault();
      const inp = document.getElementById("chat-input");
      const text = inp.value.trim();
      if (!text) return;
      const p = STATE.profiles.find(x => x.id === STATE.activeProfileId) || STATE.profiles[0];
      STATE.chat.push({ sender: p.name, text, out: true });
      inp.value = "";
      saveState(STATE);
      renderChat();
    }
  });

  // Live Input / Change listeners
  document.addEventListener("input", e => {
    if (e.target.id === "student-search-input") {
      window.SD_UI.page = 1;
      window.UI_FILTERS.studentQuery = e.target.value;
      const pos = e.target.selectionStart;
      navigate("students-directory", false);
      const next = document.getElementById("student-search-input");
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    } else if (e.target.id === "book-search") {
      document.getElementById("book-results").innerHTML = window.findBooks(e.target.value);
    } else if (e.target.id === "store-input") {
      showStoreOptions(e.target);
    } else if (e.target.id === "order-search") {
      window.ORDER_UI.q = e.target.value;
      document.getElementById("order-list").innerHTML = window.orderList();
    } else if (e.target.id === "stf-search") {
      window.SF.q = e.target.value;
      document.getElementById("stf-list").innerHTML = window.sfCards();
    } else if (e.target.id === "lg-search") {
      Object.assign(window.LG, { q: e.target.value, sel: [] });
      document.getElementById("lg-list").innerHTML = window.lgTable();
    } else if (e.target.id === "bh-search") {
      window.BH.q = e.target.value;
      document.getElementById("bh-list").innerHTML = window.behRows();
    } else if (e.target.id === "ar-search") {
      Object.assign(window.AR, { q: e.target.value, page: 1 });
      document.getElementById("ar-list").innerHTML = window.admTable();
    } else if (e.target.id === "global-search-input") {
      renderSearch(e.target.value);
    }
  });

  document.addEventListener("change", e => {
    if (e.target.id === "pf-photo-input" || e.target.id === "acc-photo-input") {
      const file = e.target.files[0];
      if (!file) return;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"), side = Math.min(img.width, img.height);
        c.width = c.height = 240;
        c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 240, 240);
        STATE.myPhoto = c.toDataURL("image/jpeg", 0.85);
        saveState(STATE);
        URL.revokeObjectURL(img.src);
        const preview = document.getElementById("acc-preview");
        if (preview) preview.innerHTML = accPhoto();
        navigate("my-profile", false);
      };
      img.onerror = () => toast("That file is not a picture");
      img.src = URL.createObjectURL(file);
    } else if (e.target.id === "sm-home") {
      sfUpdate(e.target.dataset.id, { home: e.target.value });
      saveState(STATE);
      toast("Saved");
    } else if (e.target.id === "sm-photo") {
      const file = e.target.files[0], id = e.target.dataset.id;
      if (!file) return;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"), side = Math.min(img.width, img.height);
        c.width = c.height = 160;
        c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
        sfUpdate(id, { photo: c.toDataURL("image/jpeg", 0.8) });
        saveState(STATE);
        URL.revokeObjectURL(img.src);
        navigate(window.SF_ROUTE, false);
      };
      img.onerror = () => toast("That file is not a picture");
      img.src = URL.createObjectURL(file);
    } else if (e.target.dataset.lg) {
      const ui = window.LG, id = e.target.dataset.lg;
      ui.sel = e.target.checked ? [...ui.sel, id] : ui.sel.filter(x => x !== id);
      document.getElementById("lg-list").innerHTML = window.lgTable();
    } else if (["lg-school", "lg-year", "lg-cls", "lg-sec"].includes(e.target.id)) {
      Object.assign(window.LG, { [e.target.id.slice(3)]: e.target.value, sel: [] });
      if (e.target.id === "lg-school") window.LG.cls = lgClasses(e.target.value)[e.target.value === "School K-10" ? 11 : 0];
      navigate(window.LG_ROUTE, false);
    } else if (e.target.id === "bh-school" || e.target.id === "bh-cls") {
      Object.assign(window.BH, { [e.target.id.slice(3)]: e.target.value, id: null });
      if (e.target.id === "bh-school") window.BH.cls = "";
      navigate(window.BEH_ROUTE, false);
    } else if (e.target.id === "ar-status" || e.target.id === "ar-size") {
      window.AR[e.target.id.slice(3)] = e.target.id === "ar-size" ? Number(e.target.value) : e.target.value;
      window.AR.page = 1;
      navigate("students-admissions", false);
    } else if (e.target.dataset.arcol) {
      const ui = window.AR, c = Number(e.target.dataset.arcol);
      ui.hide = e.target.checked ? ui.hide.filter(x => x !== c) : [...ui.hide, c];
      navigate("students-admissions", false);
    } else if (e.target.closest("#adm-form")) {
      const d = window.ADM.data;
      if (e.target.dataset.file) {
        d.files = { ...d.files, [e.target.dataset.file]: e.target.files[0]?.name || "" };
        e.target.nextElementSibling.textContent = d.files[e.target.dataset.file];
        return;
      }
      keepAdmission();
      if (e.target.name === "group") { delete d.targetGrade; navigate("students-admissions", false); }
      if (e.target.name === "targetGrade") navigate("students-admissions", false);
    } else if (e.target.dataset.sf) {
      const st = STATE.students.find(x => x.id === e.target.dataset.id), k = e.target.dataset.sf, v = e.target.value.trim();
      if (k === "roll" && !/^\d{0,3}$/.test(v)) { e.target.value = st.roll || ""; toast("Roll must be a number"); return; }
      st[k] = k === "roll" ? Number(v) : v;
      saveState(STATE);
      toast("Saved");
    } else if (e.target.dataset.col) {
      const ui = window.SD_UI, c = Number(e.target.dataset.col);
      ui.hide = e.target.checked ? ui.hide.filter(x => x !== c) : [...ui.hide, c];
      navigate("students-directory", false);
    } else if (e.target.id === "sd-school" || e.target.id === "sd-status") {
      window.SD_UI[e.target.id.slice(3)] = e.target.value;
      window.SD_UI.page = 1;
      navigate("students-directory", false);
    } else if (e.target.id === "sd-section" || e.target.id === "sd-size") {
      window.SD_UI[e.target.id === "sd-size" ? "size" : "section"] = e.target.id === "sd-size" ? Number(e.target.value) : e.target.value;
      window.SD_UI.page = 1;
      navigate("students-directory", false);
    } else if (e.target.dataset.sd) {
      const st = STATE.students.find(x => x.id === e.target.dataset.id), k = e.target.dataset.sd, v = e.target.value.trim();
      const ok = k === "roll" ? /^\d{0,3}$/.test(v) : /^([0-9+\- ]{7,15})?$/.test(v);
      if (!ok) { e.target.value = st[k] || ""; toast("That value is not valid"); return; }
      st[k] = k === "roll" ? Number(v) : v;
      saveState(STATE);
      toast("Saved");
    } else if (e.target.id === "sd-import") {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file || !confirm("This app has no login. Only import sample data, not real student details. Continue?")) return;
      file.text().then(text => {
        const rows = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean)
          .map(line => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, "").replace(/""/g, '"').trim()));
        const cols = (rows.shift() || []).map(c => c.toLowerCase());
        const get = (r, n) => r[cols.indexOf(n)] || "";
        let id = Math.max(1300, ...STATE.students.map(s => Number(s.id.split("-")[1]) || 0));
        const added = rows.filter(r => get(r, "name") && get(r, "grade")).map(r => ({
          id: `PSS-${++id}`, name: get(r, "name"), grade: get(r, "grade"), section: get(r, "section") || "A", roll: Number(get(r, "roll")) || 0,
          gender: get(r, "gender") || "—", guardian: get(r, "guardian"), phone: get(r, "phone"), due: 0, status: "Active", scholarship: "None"
        }));
        STATE.students.push(...added);
        saveState(STATE);
        navigate("students-directory", false);
        toast(added.length ? `Imported ${added.length} students` : "No rows found. The file needs Name and Grade columns");
      });
    } else if (e.target.id === "leave-size") {
      Object.assign(window.LEAVE_UI, { size: Number(e.target.value), page: 1 });
      navigate("my-leave", false);
    } else if (e.target.id === "admit-student-sel") {
      window.UI_FILTERS.admitStudent = e.target.value;
      navigate("exams-admit-cards", false);
    } else if (e.target.id === "student-grade-filter") {
      window.UI_FILTERS.studentGrade = e.target.value;
      navigate("students-directory", false);
    } else if (e.target.id === "marksheet-student-sel") {
      window.UI_FILTERS.marksheetStudent = e.target.value;
      navigate("marks-marksheets", false);
    } else if (e.target.matches('[data-action="edit-mark"]')) {
      const sid = e.target.dataset.student;
      const sub = e.target.dataset.subject;
      STATE.marks[sid] = STATE.marks[sid] || {};
      if (e.target.value === "") delete STATE.marks[sid][sub];
      else STATE.marks[sid][sub] = Math.max(0, Math.min(100, Number(e.target.value) || 0));
      saveState(STATE);
      navigate("marks-entry", false);
    }
  });

  // Store dropdown
  function showStoreOptions(input) {
    const box = document.getElementById("store-options");
    box.innerHTML = window.storeOptions(input.value);
    box.hidden = false;
    box.scrollTop = 0;
  }
  document.addEventListener("focusin", e => { if (e.target.id === "store-input") showStoreOptions(e.target); });
  document.addEventListener("click", e => {
    const box = document.getElementById("store-options");
    if (box && e.target.id !== "store-input" && !e.target.closest("#store-options")) box.hidden = true;
  });
  document.addEventListener("keydown", e => {
    const box = document.getElementById("store-options");
    if (box && e.key === "Escape") box.hidden = true;
  });

  document.documentElement.classList.toggle("dark-look", !!window.STATE.darkLook);

  function accPhoto() {
    return STATE.myPhoto ? `<img src="${STATE.myPhoto}" alt="My photo" />`
      : `<span class="avatar-circle">${esc(me().name.split(" ").map(x => x[0]).join("").slice(0, 2))}</span>`;
  }
  document.addEventListener("input", e => {
    if (e.target.closest("#pf-account-form") && e.target.name) document.getElementById("acc-save").disabled = false;
  });

  document.addEventListener("click", e => {
    if (e.target.closest('.sidebar [data-route="students-admissions"]')) Object.assign(window.ADM, { open: false, data: {} });
  }, true);

  // Press and hold to stop a staff account
  let holdTimer;
  document.addEventListener("pointerdown", e => {
    const btn = e.target.closest(".sm-stop");
    if (!btn) return;
    holdTimer = setTimeout(() => {
      sfUpdate(btn.dataset.id, { stopped: true });
      saveState(STATE);
      navigate(window.SF_ROUTE, false);
      toast("Account marked as stopped");
    }, 1500);
  });
  ["pointerup", "pointercancel", "pointerout"].forEach(n => document.addEventListener(n, () => clearTimeout(holdTimer)));
  document.addEventListener("click", e => {
    if (e.target.closest(".sidebar [data-route]")) { window.SF_PERSON = null; window.SF_DRAFT = null; }
  }, true);

  // The menu always opens the list, not the last profile
  document.addEventListener("click", e => {
    if (e.target.closest('.sidebar [data-route="students-directory"]')) window.SD_PROFILE = null;
  }, true);

  function keepAdmission() {
    const form = document.getElementById("adm-form");
    for (const [k, v] of new FormData(form)) window.ADM.data[k] = v.trim();
  }

  function openDiscipline(studentId) {
    const list = STATE.students.filter(s => s.status === "Active").sort((a, b) => a.name.localeCompare(b.name));
    openModal("Send home or suspend", `<form id="dc-form" data-from="${studentId ? "profile" : "menu"}"><div class="form-grid">
      <label class="field form-span-2"><span class="field-label">Student</span><select class="select" name="studentId" required><option value="">Select student</option>${list.map(s => `<option value="${esc(s.id)}" ${s.id === studentId ? "selected" : ""}>${esc(s.name)} (${esc(s.grade)} ${esc(s.section)})</option>`).join("")}</select></label>
      <label class="field"><span class="field-label">Action</span><select class="select" name="type"><option>Sent home</option><option>Suspended</option></select></label>
      <label class="field"><span class="field-label">Days (for suspension)</span><input class="input" type="number" name="days" min="1" max="30" value="1" required /></label>
      <label class="field form-span-2"><span class="field-label">Reason</span><select class="select" name="reason"><option>Uniform or rules</option><option>Behaviour</option><option>Fighting</option><option>Health</option><option>Other</option></select></label>
      <label class="field form-span-2"><span class="field-label">Note (optional)</span><textarea class="textarea" name="note" rows="3"></textarea></label></div>
      <div class="form-actions"><button type="button" class="btn btn-secondary" data-dialog-close>Cancel</button><button type="submit" class="btn btn-primary">Save</button></div></form>`);
  }

  // Controls
  menuOpenBtn.addEventListener("click", openDrawer);
  document.getElementById("bottom-menu-btn").addEventListener("click", openDrawer);
  document.getElementById("sidebar-close").addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);
  document.getElementById("profile-switcher-btn").addEventListener("click", openProfileSwitcher);
  document.getElementById("quick-notice-btn").addEventListener("click", () => navigate("comm-notices"));
  document.getElementById("search-open-btn").addEventListener("click", () => {
    renderSearch("");
    searchDialog.showModal();
    searchInput.value = "";
    searchInput.focus();
  });
  document.getElementById("chat-fab").addEventListener("click", () => {
    renderChat();
    chatDialog.showModal();
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && sidebar.classList.contains("is-open")) {
      closeDrawer();
    } else if (e.key === "/" && !e.target.matches("input, textarea, select") && !searchDialog.open) {
      e.preventDefault();
      renderSearch("");
      searchDialog.showModal();
      searchInput.value = "";
      searchInput.focus();
    }
  });

  // Fallback for <dialog closedby="any"> in older browsers (per Modern Web Guidance)
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (ev, dlg) => {
      const r = dlg.getBoundingClientRect();
      return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach(dlg => {
      let downOutside = false;
      dlg.addEventListener("pointerdown", ev => { downOutside = outside(ev, dlg); });
      dlg.addEventListener("pointerup", ev => { if (downOutside && outside(ev, dlg)) dlg.close(); });
    });
  }

  // Boot
  hydrateIcons();
  renderProfileChip();
  navigate("home", false);
})();
