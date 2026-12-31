/* ==========================================================================
   js/admin.js — Login/Register, Dashboard, Labs/Computers CRUD & Reports
   Owner: Person 3
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initAuthPage();
  initAdminDashboard();
  initManageLabs();
  initManageReports();
});

/* ---- Login & Register ---- */
function initAuthPage() {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  if (!loginForm || !registerForm) return;

  let loginRole = "Student";
  let registerRole = "Student";

  const bindRoleGroup = (containerId, onSelect) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.addEventListener("click", e => {
      const btn = e.target.closest("[data-role-pick]");
      if (!btn) return;
      container.querySelectorAll("[data-role-pick]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      onSelect(btn.dataset.rolePick);
    });
  };

  bindRoleGroup("loginRoleGroup", role => { loginRole = role; });
  bindRoleGroup("registerRoleGroup", role => { registerRole = role; });

  document.getElementById("jumpToRegister")?.addEventListener("click", e => {
    e.preventDefault();
    document.getElementById("regName")?.focus();
  });

  loginForm.addEventListener("submit", e => {
    e.preventDefault();
    const identifier = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const msgEl = document.getElementById("loginMessage");

    const user = loadData("users").find(u =>
      (u.email.toLowerCase() === identifier || u.id.toLowerCase() === identifier) &&
      u.password === password
    );

    if (!user) {
      msgEl.textContent = "Invalid email/ID or password. Demo password is 1234.";
      msgEl.className = "form-message error";
      return;
    }

    if (user.role !== loginRole) {
      msgEl.textContent = `This account is registered as ${user.role}. Please switch the Role selector.`;
      msgEl.className = "form-message error";
      return;
    }

    setCurrentUser(user);
    msgEl.textContent = `Welcome back, ${user.name}! Redirecting...`;
    msgEl.className = "form-message success";

    setTimeout(() => {
      window.location.href = user.role === "Staff" ? "admin-dashboard.html" : "booking.html";
    }, 550);
  });

  registerForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const id = document.getElementById("regId").value.trim().toUpperCase();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;
    const confirmPass = document.getElementById("regConfirm").value;
    const msgEl = document.getElementById("registerMessage");

    if (password !== confirmPass) {
      msgEl.textContent = "Passwords do not match.";
      msgEl.className = "form-message error";
      return;
    }

    const users = loadData("users");
    if (users.some(u => u.id.toUpperCase() === id || u.email.toLowerCase() === email)) {
      msgEl.textContent = "An account with this ID or email already exists.";
      msgEl.className = "form-message error";
      return;
    }

    users.unshift({ id, name, email, role: registerRole, password });
    saveData("users", users);
    logActivity("New account registered", `${id} · ${name} (${registerRole})`);

    registerForm.reset();
    msgEl.textContent = "Account created! You can now sign in using the form on the left.";
    msgEl.className = "form-message success";
    showToast("Registration successful!", "success");
  });
}

/* ---- Admin Dashboard ---- */
function initAdminDashboard() {
  const kpiLabs = document.getElementById("totalLabs");
  if (!kpiLabs) return;

  const labs = loadData("labs");
  const bookings = loadData("bookings");
  const reports = loadData("reports");
  const activities = loadData("activities");

  const minTotal = labs.reduce((sum, l) => sum + Number(l.minCap || l.capacity || 0), 0);
  const maxTotal = labs.reduce((sum, l) => sum + Number(l.maxCap || l.capacity || 0), 0);
  const pendingCount = bookings.filter(b => b.status === "Pending").length;
  const openReports = reports.filter(r => r.status !== "Resolved").length;

  kpiLabs.textContent = labs.length;
  document.getElementById("totalCapacity").textContent = minTotal === maxTotal ? `${minTotal}` : `${minTotal}–${maxTotal}`;
  document.getElementById("capacitySub").textContent = `Computers across all ${labs.length} labs`;
  document.getElementById("pendingBookings").textContent = pendingCount;
  document.getElementById("openReports").textContent = openReports;

  document.getElementById("capacityList").innerHTML = labs.map(lab => `
    <div class="capacity-row">
      <strong>${escapeHtml(lab.name)}</strong>
      <span class="badge badge-blue">${escapeHtml(formatLabRange(lab))}</span>
    </div>`).join("");

  document.getElementById("activityList").innerHTML = activities.slice(0, 4).map(item => `
    <div class="activity-row">
      <div>
        <strong>${escapeHtml(item.title)}</strong>
        <small>${escapeHtml(item.meta)}</small>
      </div>
      <span class="activity-time">${escapeHtml(item.time)}</span>
    </div>`).join("");
}

/* ---- Manage Laboratories & Computers ---- */
function initManageLabs() {
  const labBody = document.getElementById("labTableBody");
  const pcBody = document.getElementById("computerTableBody");
  if (!labBody || !pcBody) return;

  const labsSection = document.getElementById("labsSection");
  const computersSection = document.getElementById("computersSection");
  const labForm = document.getElementById("labForm");
  const pcForm = document.getElementById("computerForm");

  // Filter buttons show focused view or both (default matches wireframe showing both)
  const tabBtns = document.querySelectorAll("[data-lab-tab]");
  let activeTab = "all";
  const applyTabView = () => {
    labsSection.classList.toggle("hidden", activeTab === "computers");
    computersSection.classList.toggle("hidden", activeTab === "labs");
    tabBtns.forEach(btn => {
      const target = btn.dataset.labTab;
      btn.classList.toggle("active", activeTab === target || (activeTab === "all" && target === "labs"));
    });
  };
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.labTab;
      activeTab = (activeTab === target) ? "all" : target;
      applyTabView();
    });
  });

  const populatePcLabSelect = () => {
    document.getElementById("pcLab").innerHTML = loadData("labs")
      .map(l => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.name)}</option>`).join("");
  };

  const renderLabs = () => {
    const labs = loadData("labs");
    labBody.innerHTML = labs.length
      ? labs.map(l => `
          <tr>
            <td><strong>${escapeHtml(l.id)}</strong></td>
            <td>${escapeHtml(l.name)}</td>
            <td>${escapeHtml(l.location)}</td>
            <td>${escapeHtml(l.capacity)}</td>
            <td>${escapeHtml(l.facilities)}</td>
            <td>
              <div class="table-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-edit-lab="${escapeHtml(l.id)}">Edit</button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-delete-lab="${escapeHtml(l.id)}">Delete</button>
              </div>
            </td>
          </tr>`).join("")
      : `<tr><td colspan="6" class="empty-cell">No laboratories registered.</td></tr>`;
    populatePcLabSelect();
  };

  const renderComputers = () => {
    const pcs = loadData("computers");
    pcBody.innerHTML = pcs.length
      ? pcs.map(pc => `
          <tr>
            <td><strong>${escapeHtml(pc.id)}</strong></td>
            <td>${escapeHtml(getLabShort(pc.labId))}</td>
            <td><span class="${badgeClass(pc.status)}">${escapeHtml(pc.status)}</span></td>
            <td>
              <div class="table-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-edit-pc="${escapeHtml(pc.id)}">Edit</button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-delete-pc="${escapeHtml(pc.id)}">Delete</button>
              </div>
            </td>
          </tr>`).join("")
      : `<tr><td colspan="4" class="empty-cell">No computer records registered.</td></tr>`;
  };

  // Add / Edit Lab
  document.getElementById("addLabBtn").addEventListener("click", () => {
    labForm.reset();
    labForm.originalId.value = "";
    document.getElementById("labModalHeading").textContent = "Add Laboratory";
    openModal("labModal");
  });

  labBody.addEventListener("click", e => {
    const editBtn = e.target.closest("[data-edit-lab]");
    const delBtn = e.target.closest("[data-delete-lab]");

    if (editBtn) {
      const lab = getLabById(editBtn.dataset.editLab);
      if (!lab) return;
      labForm.originalId.value = lab.id;
      labForm.labId.value = lab.id;
      labForm.name.value = lab.name;
      labForm.location.value = lab.location;
      labForm.capacity.value = lab.capacity;
      labForm.facilities.value = lab.facilities;
      document.getElementById("labModalHeading").textContent = "Edit Laboratory";
      openModal("labModal");
    }

    if (delBtn) {
      const id = delBtn.dataset.deleteLab;
      if (!confirm(`Delete laboratory ${id} and remove associated computer records?`)) return;
      saveData("labs", loadData("labs").filter(l => l.id !== id));
      saveData("computers", loadData("computers").filter(pc => pc.labId !== id));
      logActivity("Laboratory removed", id);
      renderLabs();
      renderComputers();
      showToast("Laboratory deleted.");
    }
  });

  labForm.addEventListener("submit", e => {
    e.preventDefault();
    const originalId = labForm.originalId.value.trim();
    const id = labForm.labId.value.trim().toUpperCase();
    const name = labForm.name.value.trim();
    const location = labForm.location.value.trim();
    const capacity = Number(labForm.capacity.value);
    const facilities = labForm.facilities.value.trim();

    const labs = loadData("labs");
    const numMatch = id.match(/(\d+)$/);
    const shortName = numMatch ? `FSKM Lab ${String(numMatch[1]).padStart(2, "0")}` : name;

    if (originalId) {
      const idx = labs.findIndex(l => l.id === originalId);
      if (idx !== -1) labs[idx] = { ...labs[idx], id, name, shortName, location, capacity, minCap: capacity, maxCap: capacity, facilities };
      logActivity("Laboratory updated", `${id} · ${name}`);
    } else {
      if (labs.some(l => l.id === id)) {
        showToast("Laboratory ID already exists.", "error");
        return;
      }
      labs.push({ id, name, shortName, location, capacity, minCap: capacity, maxCap: capacity, facilities });
      logActivity("New laboratory added", `${id} · ${name}`);
    }

    saveData("labs", labs);
    closeModal("labModal");
    renderLabs();
    renderComputers();
    showToast(originalId ? "Laboratory updated." : "Laboratory added.", "success");
  });

  // Add / Edit Computer
  document.getElementById("addPcBtn").addEventListener("click", () => {
    pcForm.reset();
    pcForm.originalId.value = "";
    populatePcLabSelect();
    document.getElementById("pcModalHeading").textContent = "Add Computer";
    openModal("pcModal");
  });

  pcBody.addEventListener("click", e => {
    const editBtn = e.target.closest("[data-edit-pc]");
    const delBtn = e.target.closest("[data-delete-pc]");

    if (editBtn) {
      const pc = loadData("computers").find(item => item.id === editBtn.dataset.editPc);
      if (!pc) return;
      populatePcLabSelect();
      pcForm.originalId.value = pc.id;
      pcForm.computerId.value = pc.id;
      pcForm.labId.value = pc.labId;
      pcForm.status.value = pc.status;
      document.getElementById("pcModalHeading").textContent = "Edit Computer";
      openModal("pcModal");
    }

    if (delBtn) {
      const id = delBtn.dataset.deletePc;
      if (!confirm(`Delete computer record ${id}?`)) return;
      saveData("computers", loadData("computers").filter(pc => pc.id !== id));
      logActivity("Computer record removed", id);
      renderComputers();
      showToast("Computer deleted.");
    }
  });

  pcForm.addEventListener("submit", e => {
    e.preventDefault();
    const originalId = pcForm.originalId.value.trim();
    const id = pcForm.computerId.value.trim().toUpperCase();
    const labId = pcForm.labId.value;
    const status = pcForm.status.value;

    const pcs = loadData("computers");
    if (originalId) {
      const idx = pcs.findIndex(pc => pc.id === originalId);
      if (idx !== -1) pcs[idx] = { id, labId, status };
      logActivity("Computer status updated", `${id} · ${status}`);
    } else {
      if (pcs.some(pc => pc.id === id)) {
        showToast("Computer ID already exists.", "error");
        return;
      }
      pcs.unshift({ id, labId, status });
      logActivity("New computer added", `${id} · ${getLabShort(labId)}`);
    }

    saveData("computers", pcs);
    closeModal("pcModal");
    renderComputers();
    showToast(originalId ? "Computer updated." : "Computer added.", "success");
  });

  renderLabs();
  renderComputers();
}

/* ---- Manage Maintenance Reports ---- */
function initManageReports() {
  const tbody = document.getElementById("reportTableBody");
  if (!tbody) return;

  const statusFilter = document.getElementById("reportStatusFilter");
  const searchInput = document.getElementById("reportSearch");
  const applyBtn = document.getElementById("applyReportFilters");
  const detailPanel = document.getElementById("reportDetailPanel");
  const updateSelect = document.getElementById("updateStatusSelect");
  const updateBtn = document.getElementById("updateProgressBtn");

  let selectedId = loadData("reports")[0]?.id || null;

  const renderDetails = report => {
    if (!report) {
      detailPanel.classList.add("hidden");
      return;
    }
    detailPanel.classList.remove("hidden");
    document.getElementById("detailReportId").textContent = report.id;
    document.getElementById("detailReporter").textContent = report.userName;
    document.getElementById("detailLocation").textContent = `${getLabShort(report.labId)} · ${report.computerId}`;
    document.getElementById("detailFault").textContent = report.faultType;
    document.getElementById("detailSubmitted").textContent = `${formatDisplayDate(report.date)} · ${report.time || "9:00 AM"}`;
    document.getElementById("detailDescription").textContent = report.description;
    updateSelect.value = report.status;

    const steps = ["Submitted", "In Progress", "Resolved"];
    const stepClasses = ["active-amber", "active-blue", "active-mint"];
    const currentIdx = steps.indexOf(report.status);
    document.getElementById("workflowSteps").innerHTML = steps.map((label, idx) =>
      `<div class="workflow-step ${idx <= currentIdx ? stepClasses[idx] : ""}">${label}</div>`
    ).join("");
  };

  const renderQueue = () => {
    const status = statusFilter.value;
    const query = searchInput.value.trim().toLowerCase();

    const filtered = loadData("reports").filter(r => {
      const matchesStatus = !status || r.status === status;
      const matchesQuery = !query ||
        r.id.toLowerCase().includes(query) ||
        r.userName.toLowerCase().includes(query) ||
        r.computerId.toLowerCase().includes(query) ||
        getLabName(r.labId).toLowerCase().includes(query) ||
        getLabShort(r.labId).toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

    tbody.innerHTML = filtered.length
      ? filtered.map(r => `
          <tr class="${r.id === selectedId ? "is-selected" : ""}">
            <td><strong>${escapeHtml(r.id)}</strong></td>
            <td>${escapeHtml(r.userName)}</td>
            <td>${escapeHtml(getLabShort(r.labId))}</td>
            <td>${escapeHtml(r.computerId)}</td>
            <td>${escapeHtml(r.faultType)}</td>
            <td>${escapeHtml(formatDisplayDate(r.date))}</td>
            <td><span class="${badgeClass(r.status)}">${escapeHtml(r.status)}</span></td>
            <td><button type="button" class="text-link-btn" data-select-report="${escapeHtml(r.id)}">View</button></td>
          </tr>`).join("")
      : `<tr><td colspan="8" class="empty-cell">No maintenance reports match your filters.</td></tr>`;

    const current = filtered.find(r => r.id === selectedId) || filtered[0] || null;
    selectedId = current?.id || null;
    renderDetails(current);
  };

  tbody.addEventListener("click", e => {
    const btn = e.target.closest("[data-select-report]");
    if (!btn) return;
    selectedId = btn.dataset.selectReport;
    renderQueue();
  });

  updateBtn.addEventListener("click", () => {
    if (!selectedId) return;
    const newStatus = updateSelect.value;
    const reports = loadData("reports");
    const target = reports.find(r => r.id === selectedId);
    if (!target) return;

    target.status = newStatus;
    saveData("reports", reports);

    // Sync matching computer status automatically when repair progresses/resolves
    const computers = loadData("computers");
    const pcMatch = computers.find(pc => pc.labId === target.labId && pc.id.endsWith(target.computerId));
    if (pcMatch) {
      if (newStatus === "In Progress") pcMatch.status = "Under Maintenance";
      if (newStatus === "Resolved") pcMatch.status = "Available";
      saveData("computers", computers);
    }

    logActivity("Maintenance status updated", `${target.id} · ${newStatus}`);
    renderQueue();
    showToast(`Report ${target.id} updated to ${newStatus}.`, "success");
  });

  applyBtn.addEventListener("click", renderQueue);
  statusFilter.addEventListener("change", renderQueue);
  searchInput.addEventListener("input", renderQueue);

  renderQueue();
}