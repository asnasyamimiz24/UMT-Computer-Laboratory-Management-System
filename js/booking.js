/* ==========================================================================
   js/booking.js — Booking & My Bookings, Maintenance & Manage Bookings
   Owner: Person 2
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initBookingPage();
  initMaintenancePage();
  initManageBookings();
});

/* ---- Booking & My Bookings ---- */
function initBookingPage() {
  const form = document.getElementById("bookingForm");
  const tbody = document.getElementById("bookingRows");
  if (!form || !tbody) return;

  const studentBtn = document.getElementById("studentBtn");
  const lecturerBtn = document.getElementById("lecturerBtn");
  const studentCard = document.getElementById("typeStudentCard");
  const lecturerCard = document.getElementById("typeLecturerCard");
  const roleInput = document.getElementById("bookingRole");
  const labSelect = document.getElementById("labSelect");
  const computerField = document.getElementById("computerField");
  const computerSelect = document.getElementById("computerSelect");
  const dateInput = document.getElementById("bookingDate");
  const timeSelect = document.getElementById("timeSlot");
  const purposeInput = document.getElementById("purpose");
  const formMessage = document.getElementById("formMessage");

  let activeFilter = "All";

  const populateLabs = () => {
    const labs = loadData("labs");
    labSelect.innerHTML = `<option value="">Select a laboratory</option>` +
      labs.map(l => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.name)}</option>`).join("");
  };

  const populateComputers = () => {
    const labId = labSelect.value;
    if (!labId) {
      computerSelect.innerHTML = `<option value="">Select a laboratory first</option>`;
      return;
    }
    const available = loadData("computers").filter(pc => pc.labId === labId && pc.status === "Available");
    computerSelect.innerHTML = available.length
      ? `<option value="">Select an available computer</option>` +
        available.map(pc => {
          const shortCode = pc.id.includes("PC-") ? `PC-${pc.id.split("PC-")[1]}` : pc.id;
          return `<option value="${escapeHtml(shortCode)}">${escapeHtml(pc.id)} (Available)</option>`;
        }).join("")
      : `<option value="">No available PCs in this lab</option>`;
  };

  const setRoleMode = role => {
    const isLecturer = role === "Lecturer";
    roleInput.value = isLecturer ? "Lecturer" : "Student";
    studentBtn.classList.toggle("active", !isLecturer);
    lecturerBtn.classList.toggle("active", isLecturer);
    studentCard.classList.toggle("active", !isLecturer);
    lecturerCard.classList.toggle("active", isLecturer);
    computerField.classList.toggle("hidden", isLecturer);
    computerSelect.required = !isLecturer;
    if (isLecturer) computerSelect.value = "";
  };

  const renderMyBookings = () => {
    const rows = loadData("bookings").filter(b => activeFilter === "All" || b.status === activeFilter);
    tbody.innerHTML = rows.length
      ? rows.map(b => {
          const locationLabel = b.computerId
            ? `${getLabShort(b.labId)} · ${b.computerId}`
            : getLabShort(b.labId);
          return `
            <tr>
              <td><strong>${escapeHtml(b.id)}</strong></td>
              <td>${escapeHtml(b.computerId ? "Computer" : "Laboratory")}</td>
              <td>${escapeHtml(locationLabel)}</td>
              <td>${escapeHtml(formatDisplayDate(b.date))}</td>
              <td>${escapeHtml(b.time)}</td>
              <td><span class="${badgeClass(b.status)}">${escapeHtml(b.status)}</span></td>
            </tr>`;
        }).join("")
      : `<tr><td colspan="6" class="empty-cell">No ${escapeHtml(activeFilter.toLowerCase())} bookings found.</td></tr>`;
  };

  // Switch between Student and Lecturer modes
  studentBtn.addEventListener("click", () => setRoleMode("Student"));
  lecturerBtn.addEventListener("click", () => setRoleMode("Lecturer"));
  studentCard.addEventListener("click", () => setRoleMode("Student"));
  lecturerCard.addEventListener("click", () => setRoleMode("Lecturer"));
  labSelect.addEventListener("change", populateComputers);

  // Filter buttons
  document.querySelectorAll("[data-booking-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-booking-filter]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.bookingFilter;
      renderMyBookings();
    });
  });

  // Submit booking with simple slot conflict check
  form.addEventListener("submit", e => {
    e.preventDefault();
    const role = roleInput.value;
    const labId = labSelect.value;
    const computerId = role === "Student" ? computerSelect.value : "";
    const date = dateInput.value;
    const time = timeSelect.value;
    const purpose = purposeInput.value.trim();

    if (!labId || !date || !time || !purpose || (role === "Student" && !computerId)) {
      formMessage.textContent = "Please complete all required booking fields.";
      formMessage.className = "form-message error";
      return;
    }

    const bookings = loadData("bookings");
    const conflict = bookings.find(b =>
      b.status !== "Rejected" &&
      b.labId === labId &&
      b.date === date &&
      b.time === time &&
      (!b.computerId || !computerId || b.computerId === computerId)
    );

    if (conflict) {
      formMessage.textContent = `Time slot conflicts with existing booking ${conflict.id} (${conflict.status}).`;
      formMessage.className = "form-message error";
      return;
    }

    const sessionUser = getCurrentUser();
    const newId = makeSequentialId("BK", "bookings", 25043);
    const userName = sessionUser ? sessionUser.name : (role === "Lecturer" ? "Guest Lecturer" : "Guest Student");

    bookings.unshift({
      id: newId,
      userName,
      role,
      labId,
      computerId,
      type: role === "Lecturer" ? "Entire lab" : "Individual PC",
      date,
      time,
      purpose,
      status: "Pending"
    });
    saveData("bookings", bookings);
    logActivity("New booking request submitted", `${newId} · ${userName}`);

    form.reset();
    setRoleMode(role);
    populateComputers();
    activeFilter = "All";
    document.querySelectorAll("[data-booking-filter]").forEach(b => b.classList.toggle("active", b.dataset.bookingFilter === "All"));
    renderMyBookings();

    formMessage.textContent = `Booking ${newId} submitted and is pending staff review.`;
    formMessage.className = "form-message success";
    showToast(`Booking ${newId} submitted!`, "success");
  });

  populateLabs();
  const loggedUser = getCurrentUser();
  setRoleMode(loggedUser?.role === "Lecturer" ? "Lecturer" : "Student");
  renderMyBookings();
}

/* ---- Maintenance & Guidelines ---- */
function initMaintenancePage() {
  const form = document.getElementById("maintenanceForm");
  const trackList = document.getElementById("maintenanceList");
  if (!form || !trackList) return;

  const labSelect = document.getElementById("maintenanceLab");
  const pcInput = document.getElementById("computerId");
  const faultSelect = document.getElementById("faultType");
  const descInput = document.getElementById("faultDescription");
  const msgEl = document.getElementById("maintenanceMessage");

  const populateLabs = () => {
    labSelect.innerHTML = `<option value="">Select a laboratory</option>` +
      loadData("labs").map(l => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.name)}</option>`).join("");
  };

  const renderTracking = () => {
    const reports = loadData("reports").slice(0, 6);
    trackList.innerHTML = reports.length
      ? reports.map(r => `
          <div class="track-item">
            <strong>${escapeHtml(r.id)}</strong>
            <span class="track-lab">${escapeHtml(getLabShort(r.labId))} &middot; ${escapeHtml(r.computerId)}</span>
            <span class="${badgeClass(r.status)}">${escapeHtml(r.status)}</span>
          </div>`).join("")
      : `<p class="muted">No maintenance reports submitted yet.</p>`;
  };

  form.addEventListener("submit", e => {
    e.preventDefault();
    const labId = labSelect.value;
    const computerId = pcInput.value.trim().toUpperCase();
    const faultType = faultSelect.value;
    const description = descInput.value.trim();

    if (!labId || !computerId || !faultType || !description) {
      msgEl.textContent = "Please fill in all fault report details.";
      msgEl.className = "form-message error";
      return;
    }

    const sessionUser = getCurrentUser();
    const userName = sessionUser ? sessionUser.name : "FSKM User";
    const newId = makeSequentialId("MR", "reports", 1049);
    const reports = loadData("reports");

    reports.unshift({
      id: newId,
      userName,
      labId,
      computerId,
      faultType,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      description,
      status: "Submitted"
    });
    saveData("reports", reports);
    logActivity("Maintenance report received", `${newId} · ${getLabName(labId)}`);

    form.reset();
    renderTracking();
    msgEl.textContent = `Report ${newId} submitted. Track its progress below.`;
    msgEl.className = "form-message success";
    showToast(`Maintenance report ${newId} submitted.`, "success");
  });

  populateLabs();
  renderTracking();
}

/* ---- Manage Bookings (Admin) ---- */
function initManageBookings() {
  const tbody = document.getElementById("adminBookingRows");
  if (!tbody) return;

  const statusFilter = document.getElementById("bookingStatusFilter");
  const searchInput = document.getElementById("bookingSearch");
  const applyBtn = document.getElementById("applyBookingFilters");
  const pendingBanner = document.getElementById("pendingBanner");
  const pendingBannerText = document.getElementById("pendingBannerText");

  const renderAdminBookings = () => {
    const allBookings = loadData("bookings");
    const pendingTotal = allBookings.filter(b => b.status === "Pending").length;

    pendingBanner.classList.toggle("all-clear", pendingTotal === 0);
    pendingBannerText.innerHTML = pendingTotal > 0
      ? `<strong>Pending requests need review</strong><span>${pendingTotal} request${pendingTotal === 1 ? " is" : "s are"} awaiting a decision.</span>`
      : `<strong>All caught up</strong><span>There are currently no pending booking requests.</span>`;

    const status = statusFilter.value;
    const query = searchInput.value.trim().toLowerCase();

    const filtered = allBookings.filter(b => {
      const labName = getLabName(b.labId).toLowerCase();
      const shortName = getLabShort(b.labId).toLowerCase();
      const matchesStatus = !status || b.status === status;
      const matchesQuery = !query ||
        b.id.toLowerCase().includes(query) ||
        b.userName.toLowerCase().includes(query) ||
        labName.includes(query) ||
        shortName.includes(query);
      return matchesStatus && matchesQuery;
    });

    tbody.innerHTML = filtered.length
      ? filtered.map(b => `
          <tr>
            <td><strong>${escapeHtml(b.id)}</strong></td>
            <td>${escapeHtml(b.userName)}</td>
            <td>${escapeHtml(b.role)}</td>
            <td>${escapeHtml(getLabShort(b.labId))}</td>
            <td>${escapeHtml(b.type)}</td>
            <td>${escapeHtml(formatDisplayDate(b.date))}</td>
            <td><span class="${badgeClass(b.status)}">${escapeHtml(b.status)}</span></td>
            <td>
              ${b.status === "Pending"
                ? `<div class="table-actions">
                     <button type="button" class="btn btn-primary btn-sm" data-decide-id="${escapeHtml(b.id)}" data-decision="Approved">Approve</button>
                     <button type="button" class="btn btn-secondary btn-sm" data-decide-id="${escapeHtml(b.id)}" data-decision="Rejected">Reject</button>
                   </div>`
                : `<button type="button" class="text-link-btn" data-view-booking="${escapeHtml(b.id)}">View details</button>`}
            </td>
          </tr>`).join("")
      : `<tr><td colspan="8" class="empty-cell">No booking requests match your filters.</td></tr>`;
  };

  tbody.addEventListener("click", e => {
    const decideBtn = e.target.closest("[data-decide-id]");
    const viewBtn = e.target.closest("[data-view-booking]");

    if (decideBtn) {
      const id = decideBtn.dataset.decideId;
      const decision = decideBtn.dataset.decision;
      const bookings = loadData("bookings");
      const target = bookings.find(b => b.id === id);
      if (!target) return;

      target.status = decision;
      saveData("bookings", bookings);
      logActivity(`Booking request ${decision.toLowerCase()}`, `${target.id} · ${target.userName}`);
      renderAdminBookings();
      showToast(`Booking ${id} marked as ${decision}.`, decision === "Approved" ? "success" : "");
    }

    if (viewBtn) {
      const booking = loadData("bookings").find(b => b.id === viewBtn.dataset.viewBooking);
      if (!booking) return;
      document.getElementById("bookingDetailTitle").textContent = `Booking ${booking.id}`;
      document.getElementById("bookingDetailBody").innerHTML = `
        <dl class="detail-dl">
          <dt>Requested by</dt><dd>${escapeHtml(booking.userName)} (${escapeHtml(booking.role)})</dd>
          <dt>Laboratory</dt><dd>${escapeHtml(getLabName(booking.labId))}</dd>
          <dt>Booking Type</dt><dd>${escapeHtml(booking.type)}${booking.computerId ? ` · ${escapeHtml(booking.computerId)}` : ""}</dd>
          <dt>Date &amp; Time</dt><dd>${escapeHtml(formatDisplayDate(booking.date))} · ${escapeHtml(booking.time)}</dd>
          <dt>Status</dt><dd><span class="${badgeClass(booking.status)}">${escapeHtml(booking.status)}</span></dd>
          <dt>Purpose</dt><dd>${escapeHtml(booking.purpose)}</dd>
        </dl>`;
      openModal("bookingDetailModal");
    }
  });

  applyBtn.addEventListener("click", renderAdminBookings);
  statusFilter.addEventListener("change", renderAdminBookings);
  searchInput.addEventListener("input", renderAdminBookings);

  renderAdminBookings();
}