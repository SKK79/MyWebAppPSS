// Super Admin: delete users and records. This is a screen rule only, not security.
(() => {
const R = "super-admin", ME = "S-0";
const isSuper = () => STATE.activeProfileId === "principal";
// hidden from role lists, so it cannot be given to anyone else
Object.defineProperty(SF_ROLES, "Super Admin", { enumerable: false, value: "Leads the school" });
// Sunil always stays Super Admin
const lock = list => list.map(p => p.id === ME ? { ...p, role: "Super Admin", stopped: false } : p.role === "Super Admin" ? { ...p, role: "Staff" } : p);
const baseList = window.sfList, baseUpdate = window.sfUpdate;
window.sfList = () => lock(baseList());
window.sfUpdate = (id, data) => { baseUpdate(id, data); STATE.staffList = lock(STATE.staffList); };
let key = "staffList";
const NAMES = { staffList: "Users (staff)", students: "Students", customRoles: "Added roles" };
const items = k => k === "staffList" ? sfList() : STATE[k] || [];
const keys = () => [...new Set(["staffList", "students", "customRoles", ...Object.keys(STATE).filter(k => Array.isArray(STATE[k]) && STATE[k].some(x => x && typeof x === "object"))])].filter(k => k !== "profiles");
const title = k => NAMES[k] || k.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase());
const label = x => Array.isArray(x) ? x.join(" · ") : [x.name || x.title || x.studentName || x.subject || x.text, x.id || x.no, x.role || x.grade || x.date].filter(Boolean).join(" · ") || JSON.stringify(x).slice(0, 80);
const btn = (text, call, cls = "") => `<button type="button" class="sd-btn ${cls}" onclick="SA.${call}">${text}</button>`;
window.VIEWS[R] = () => {
  const head = `<div class="sd-page"><div class="sm-wrap"><h2>Super Admin</h2>`;
  if (!isSuper()) return head + `<p class="sd-muted">Only Sunil Kumar Kharel can use this page.</p></div></div>`;
  return head + `<p class="sd-muted">Delete users and records. Download a backup first, because deleting cannot be undone.</p>
  <p>${btn("⬇ Download backup", "backup()", "is-on")}</p>
  <section class="sf-card"><label class="ad-field"><span>What do you want to manage?</span><select class="sd-btn" onchange="SA.pick(this.value)">${keys().map(k => `<option value="${k}" ${k === key ? "selected" : ""}>${title(k)} (${items(k).length})</option>`).join("")}</select></label>
  ${items(key).map((x, i) => `<div class="pc-line"><span>${esc(label(x))}</span>${x.id === ME ? "<b>Super Admin</b>" : btn("Delete", `remove(${i})`, "sm-stop")}</div>`).join("") || `<p class="sd-muted">Nothing here.</p>`}</section>
  <section class="sf-card"><h3>Erase everything</h3><p class="sd-muted">Removes your saved changes in this browser and brings back the sample data.</p>${btn("Erase all saved data", "erase()", "sm-stop")}</section></div></div>`;
};
const draw = () => { document.getElementById("main-content").innerHTML = VIEWS[R](); };
window.SA = {
  pick: k => { key = k; draw(); },
  remove: i => {
    const list = items(key), x = list[i];
    if (!isSuper() || !x || x.id === ME || !confirm(`Delete "${label(x)}"? This cannot be undone.`)) return;
    STATE[key] = list.filter((_, n) => n !== i);
    if (key === "staffList" && STATE.staffProfiles) { delete STATE.staffProfiles[x.id]; }
    if (key === "staffList" && STATE.passwords) delete STATE.passwords[x.id];
    if (key === "customRoles" && STATE.rolePerms) delete STATE.rolePerms[x.name];
    saveState(STATE); draw();
  },
  backup: () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(STATE, null, 2)], { type: "application/json" }));
    a.download = "school-backup.json"; a.click();
  },
  erase: () => {
    if (!isSuper() || prompt("Type DELETE to erase all saved data") !== "DELETE") return;
    localStorage.removeItem(STORAGE_KEY); location.reload();
  }
};

// these two pages need at least one student
["exams-admit-cards", "marks-marksheets"].forEach(id => {
  const view = window.VIEWS[id];
  window.VIEWS[id] = () => STATE.students.length ? view() : `<div class="card"><p>There are no students yet. Add one in Student Directory first.</p></div>`;
});

// ---- Super Admin powers on the staff pages ----
const toHex = b => [...new Uint8Array(b)].map(n => n.toString(16).padStart(2, "0")).join("");
Object.assign(window.SA, {
  // saved scrambled (salted PBKDF2), never as plain text
  setPassword: async id => {
    const value = document.getElementById("sm-pass").value.trim();
    if (!isSuper()) return;
    if (value.length < 8) return alert("Use at least 8 characters.");
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(value), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 310000 }, base, 256);
    STATE.passwords = { ...STATE.passwords, [id]: { salt: toHex(salt), hash: toHex(bits), at: new Date().toLocaleDateString("en-GB") } };
    saveState(STATE);
    alert("Password saved. Write it down now, because it cannot be shown again.");
    document.getElementById("main-content").innerHTML = VIEWS[SF_ROUTE]();
  },
  deleteUser: id => {
    const p = sfList().find(x => x.id === id);
    if (!isSuper() || !p || id === ME || !confirm(`Delete ${p.name}? This cannot be undone.`)) return;
    STATE.staffList = sfList().filter(x => x.id !== id);
    delete STATE.passwords?.[id]; delete STATE.staffProfiles?.[id];
    saveState(STATE);
    SF_PERSON = SF_DRAFT = null;
    document.getElementById("main-content").innerHTML = VIEWS[SF_ROUTE]();
  }
});
// roles added in Roles & Access can be given to staff
const addRoles = () => (STATE.customRoles || []).forEach(r => {
  const name = esc(r.name.replace(/\|/g, "/"));
  SF_ROLES[name] = "Other roles";
  if (!SF_CARDS[3][1].some(c => c.split("|")[1] === name)) SF_CARDS[3][1].push(`🪪|${name}|${esc((r.text || "Added role").replace(/\|/g, "/"))}`);
});
// everyone except the Super Admin can look at the staff list but not manage it
const denied = () => `<div class="card"><p>Only the Super Admin (Sunil Kumar Kharel) can manage staff, roles and passwords.</p></div>`;
[SF_ROUTE, "staff-roles", "staff-profile-changes"].forEach(route => {
  const view = window.VIEWS[route];
  window.VIEWS[route] = () => {
    addRoles();
    return isSuper() || (route === SF_ROUTE && !SF_PERSON) ? view() : denied();
  };
});
document.addEventListener("click", e => {
  const act = e.target.closest("[data-action]")?.dataset.action;
  if (!isSuper() && ["stf-add", "stf-edit", "stf-remove", "stf-stop", "stf-restore"].includes(act)) {
    e.stopPropagation(); alert("Only the Super Admin can do this.");
  }
}, true);
})();
