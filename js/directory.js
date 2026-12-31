/* ==========================================================================
   js/directory.js — About Inquiry, Labs Directory & Manage Users CRUD
   Owner: Person 1
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initInquiryForm();
  initLabsDirectory();
  initManageUsers();
});

/* ---- About Us: Inquiry Form ---- */
function initInquiryForm() {
  const form = document.getElementById("inquiryForm");
  if (!form) return;

  form.addEventListener("submit", e => {
    e.preventDefault();
    const messageEl = document.getElementById("inquiryMessage");
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !subject || !message) {
      messageEl.textContent = "Please complete all required fields.";
      messageEl.className = "form-message error";
      return;
    }

    const inquiries = loadData("inquiries");
    inquiries.unshift({
      id: makeSequentialId("INQ", "inquiries", 101),
      name, email, subject, message,
      date: new Date().toISOString().slice(0, 10)
    });
    saveData("inquiries", inquiries);

    form.reset();
    messageEl.textContent = "Thank you — your inquiry has been recorded by the FSKM laboratory office.";
    messageEl.className = "form-message success";
    showToast("Inquiry submitted successfully.", "success");
  });
}

/* ---- Laboratories & Computer Availability ---- */
function initLabsDirectory() {
  const labGrid = document.getElementById("labGrid");
  const pcTableBody = document.getElementById("computerTableBody");
  if (!labGrid || !pcTableBody) return;

  const searchInput = document.getElementById("labSearch");
  const labSelect = document.getElementById("labFilter");
  const statusSelect = document.getElementById("statusFilter");
  const applyBtn = document.getElementById("applyFilters");
  const labCountText = document.getElementById("labCountText");
  const pcCountText = document.getElementById("pcCountText");

  const populateLabOptions = () => {
    const labs = loadData("labs");
    labSelect.innerHTML = `<option value="">All laboratories</option>` +
      labs.map(lab => `<option value="${escapeHtml(lab.id)}">${escapeHtml(lab.name)}</option>`).join("");
  };

  const renderDirectory = () => {
    const query = searchInput.value.trim().toLowerCase();
    const selectedLab = labSelect.value;
    const selectedStatus = statusSelect.value;

    const labs = loadData("labs").filter(lab => {
      const matchesText = !query || lab.name.toLowerCase().includes(query) || lab.location.toLowerCase().includes(query) || lab.facilities.toLowerCase().includes(query);
      const matchesSelect = !selectedLab || lab.id === selectedLab;
      return matchesText && matchesSelect;
    });

    labCountText.textContent = `${labs.length} laborator${labs.length === 1 ? "y" : "ies"} · Sample locations and facilities`;

    labGrid.innerHTML = labs.length
      ? labs.map(lab => `
          <article class="card lab-card">
            <h3>${escapeHtml(lab.name)}</h3>
            <p class="lab-meta">${escapeHtml(lab.location)}</p>
            <p class="lab-cap">${escapeHtml(formatLabRange(lab))}</p>
            <p class="lab-facilities">${escapeHtml(lab.facilities)}</p>
            <button type="button" class="btn btn-soft btn-sm" data-view-lab="${escapeHtml(lab.id)}">View Details</button>
          </article>`).join("")
      : `<div class="card" style="grid-column:1/-1;text-align:center;"><p class="muted">No laboratories match your search criteria.</p></div>`;

    const visibleLabIds = new Set(labs.map(l => l.id));
    const computers = loadData("computers").filter(pc => {
      const inLabScope = (!query && !selectedLab) ? true : visibleLabIds.has(pc.labId);
      const matchesStatus = !selectedStatus || pc.status === selectedStatus;
      return inLabScope && matchesStatus;
    });

    pcCountText.textContent = `${computers.length} computer record${computers.length === 1 ? "" : "s"}`;

    pcTableBody.innerHTML = computers.length
      ? computers.map(pc => `
          <tr>
            <td><strong>${escapeHtml(pc.id)}</strong></td>
            <td>${escapeHtml(getLabName(pc.labId))}</td>
            <td><span class="${badgeClass(pc.status)}">${escapeHtml(pc.status)}</span></td>
          </tr>`).join("")
      : `<tr><td colspan="3" class="empty-cell">No computer records match the selected filters.</td></tr>`;
  };

  labGrid.addEventListener("click", e => {
    const btn = e.target.closest("[data-view-lab]");
    if (!btn) return;
    const lab = getLabById(btn.dataset.viewLab);
    if (!lab) return;

    const pcs = loadData("computers").filter(pc => pc.labId === lab.id);
    const availableCount = pcs.filter(pc => pc.status === "Available").length;
    const occupiedCount = pcs.filter(pc => pc.status === "Occupied").length;
    const maintCount = pcs.filter(pc => pc.status === "Under Maintenance").length;

    document.getElementById("labModalTitle").textContent = lab.name;
    document.getElementById("labModalBody").innerHTML = `
      <p class="muted">${escapeHtml(lab.location)} · ID: ${escapeHtml(lab.id)}</p>
      <div class="lab-detail-stats">
        <div class="lab-detail-item"><span>Capacity Range</span><strong>${escapeHtml(formatLabRange(lab))}</strong></div>
        <div class="lab-detail-item"><span>Facilities</span><strong>${escapeHtml(lab.facilities)}</strong></div>
        <div class="lab-detail-item"><span>Tracked Workstations</span><strong>${pcs.length} PCs (${availableCount} available)</strong></div>
        <div class="lab-detail-item"><span>Status Breakdown</span><strong>${occupiedCount} occupied · ${maintCount} maint.</strong></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Computer ID</th><th>Status</th></tr></thead>
          <tbody>
            ${pcs.length
              ? pcs.map(pc => `<tr><td>${escapeHtml(pc.id)}</td><td><span class="${badgeClass(pc.status)}">${escapeHtml(pc.status)}</span></td></tr>`).join("")
              : `<tr><td colspan="2" class="empty-cell">No workstation records registered yet.</td></tr>`}
          </tbody>
        </table>
      </div>`;
    openModal("labDetailModal");
  });

  applyBtn.addEventListener("click", renderDirectory);
  searchInput.addEventListener("input", renderDirectory);
  labSelect.addEventListener("change", renderDirectory);
  statusSelect.addEventListener("change", renderDirectory);

  populateLabOptions();
  renderDirectory();
}

/* ---- Manage Users (Admin CRUD) ---- */
function initManageUsers() {
  const tableBody = document.getElementById("usersTableBody");
  if (!tableBody) return;

  const searchInput = document.getElementById("userSearch");
  const roleFilter = document.getElementById("roleFilter");
  const applyBtn = document.getElementById("applyUserFilters");
  const addBtn = document.getElementById("addUserBtn");
  const form = document.getElementById("userForm");
  const modalTitle = document.getElementById("userModalTitle");
  const formMessage = document.getElementById("userFormMessage");

  const renderUsers = () => {
    const query = searchInput.value.trim().toLowerCase();
    const role = roleFilter.value;

    const users = loadData("users").filter(u => {
      const matchesText = !query || u.name.toLowerCase().includes(query) || u.id.toLowerCase().includes(query) || u.email.toLowerCase().includes(query);
      const matchesRole = !role || u.role === role;
      return matchesText && matchesRole;
    });

    tableBody.innerHTML = users.length
      ? users.map(u => `
          <tr>
            <td><strong>${escapeHtml(u.id)}</strong></td>
            <td>${escapeHtml(u.name)}</td>
            <td>${escapeHtml(u.email)}</td>
            <td><span class="${badgeClass(u.role)}">${escapeHtml(u.role)}</span></td>
            <td>
              <div class="table-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-edit-user="${escapeHtml(u.id)}">Edit</button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-delete-user="${escapeHtml(u.id)}">Delete</button>
              </div>
            </td>
          </tr>`).join("")
      : `<tr><td colspan="5" class="empty-cell">No user accounts match your filters.</td></tr>`;
  };

  addBtn.addEventListener("click", () => {
    form.reset();
    form.originalId.value = "";
    formMessage.textContent = "";
    modalTitle.textContent = "Add User Account";
    openModal("userModal");
  });

  tableBody.addEventListener("click", e => {
    const editBtn = e.target.closest("[data-edit-user]");
    const delBtn = e.target.closest("[data-delete-user]");

    if (editBtn) {
      const user = loadData("users").find(u => u.id === editBtn.dataset.editUser);
      if (!user) return;
      form.originalId.value = user.id;
      form.userId.value = user.id;
      form.name.value = user.name;
      form.email.value = user.email;
      form.role.value = user.role;
      formMessage.textContent = "";
      modalTitle.textContent = "Edit User Account";
      openModal("userModal");
    }

    if (delBtn) {
      const id = delBtn.dataset.deleteUser;
      const users = loadData("users");
      const target = users.find(u => u.id === id);
      if (!target || !confirm(`Delete account ${target.name} (${target.id})?`)) return;
      saveData("users", users.filter(u => u.id !== id));
      logActivity("User account removed", `${target.id} · ${target.name}`);
      renderUsers();
      showToast("User account deleted.");
    }
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const originalId = form.originalId.value.trim();
    const id = form.userId.value.trim().toUpperCase();
    const name = form.name.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const role = form.role.value;

    const users = loadData("users");
    const duplicate = users.find(u => (u.id.toUpperCase() === id || u.email.toLowerCase() === email) && u.id !== originalId);
    if (duplicate) {
      formMessage.textContent = "A user with that ID or email already exists.";
      formMessage.className = "form-message error";
      return;
    }

    if (originalId) {
      const idx = users.findIndex(u => u.id === originalId);
      if (idx !== -1) {
        users[idx] = { ...users[idx], id, name, email, role };
        logActivity("User account updated", `${id} · ${role}`);
      }
    } else {
      users.unshift({ id, name, email, role, password: "1234" });
      logActivity("New user account added", `${id} · ${name}`);
    }

    saveData("users", users);
    closeModal("userModal");
    renderUsers();
    showToast(originalId ? "User updated." : "User account created (default password: 1234).", "success");
  });

  applyBtn.addEventListener("click", renderUsers);
  searchInput.addEventListener("input", renderUsers);
  roleFilter.addEventListener("change", renderUsers);

  renderUsers();
}