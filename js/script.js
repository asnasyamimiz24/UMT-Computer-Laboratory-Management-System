/* ==========================================================================
   UMT Computer Laboratory Management System (FSKM)
   js/script.js — Shared State, Seeding, Auth Helpers & UI Utilities
   Owner: Person 1 (shared across all 11 pages)
   ========================================================================== */

const STORAGE_VERSION = "umt_clms_v2";
const KEYS = {
  users: "clms_users",
  labs: "clms_labs",
  computers: "clms_computers",
  bookings: "clms_bookings",
  reports: "clms_reports",
  activities: "clms_activities",
  inquiries: "clms_inquiries"
};

/* Seed records matched to Group 13 wireframes */
const DEMO_DATA = {
  users: [
    { id: "STU-24018", name: "Alya Hassan", email: "alya.hassan@student.umt.edu.my", role: "Student", password: "1234" },
    { id: "STU-23941", name: "Daniel Lim", email: "daniel.lim@student.umt.edu.my", role: "Student", password: "1234" },
    { id: "LEC-00812", name: "Dr. Nur Aini", email: "nuraini@umt.edu.my", role: "Lecturer", password: "1234" },
    { id: "LEC-00795", name: "Dr. Hafiz Rahman", email: "hafiz.rahman@umt.edu.my", role: "Lecturer", password: "1234" },
    { id: "STF-00126", name: "Faridah Musa", email: "faridah.musa@umt.edu.my", role: "Staff", password: "1234" },
    { id: "STF-00118", name: "Azlan Ismail", email: "azlan.ismail@umt.edu.my", role: "Staff", password: "1234" }
  ],
  labs: [
    { id: "LAB-001", name: "Computer Laboratory 1", shortName: "FSKM Lab 01", location: "Block A · Level 1", minCap: 30, maxCap: 35, capacity: 32, facilities: "Desktop PCs · Projector" },
    { id: "LAB-002", name: "Computer Laboratory 2", shortName: "FSKM Lab 02", location: "Block A · Level 2", minCap: 30, maxCap: 35, capacity: 35, facilities: "Desktop PCs · Printer" },
    { id: "LAB-003", name: "Computer Laboratory 3", shortName: "FSKM Lab 03", location: "Block A · Level 3", minCap: 30, maxCap: 35, capacity: 34, facilities: "Desktop PCs · Smart display" },
    { id: "LAB-004", name: "Computer Laboratory 4", shortName: "FSKM Lab 04", location: "Block A · Level 1", minCap: 40, maxCap: 50, capacity: 45, facilities: "Desktop PCs · Air conditioning" },
    { id: "LAB-005", name: "Computer Laboratory 5", shortName: "FSKM Lab 05", location: "Block A · Level 2", minCap: 40, maxCap: 50, capacity: 48, facilities: "Desktop PCs · Projector" },
    { id: "LAB-006", name: "Computer Laboratory 6", shortName: "FSKM Lab 06", location: "Block A · Level 3", minCap: 40, maxCap: 50, capacity: 44, facilities: "Desktop PCs · Printer" },
    { id: "LAB-007", name: "Computer Laboratory 7", shortName: "FSKM Lab 07", location: "Block A · Level 1", minCap: 40, maxCap: 50, capacity: 42, facilities: "Desktop PCs · Smart display" }
  ],
  computers: [
    { id: "LAB-01-PC-08", labId: "LAB-001", status: "Available" },
    { id: "LAB-01-PC-02", labId: "LAB-001", status: "Occupied" },
    { id: "LAB-01-PC-03", labId: "LAB-001", status: "Under Maintenance" },
    { id: "LAB-02-PC-04", labId: "LAB-002", status: "Available" },
    { id: "LAB-02-PC-08", labId: "LAB-002", status: "Under Maintenance" },
    { id: "LAB-03-PC-12", labId: "LAB-003", status: "Available" },
    { id: "LAB-04-PC-14", labId: "LAB-004", status: "Occupied" },
    { id: "LAB-04-PC-06", labId: "LAB-004", status: "Available" },
    { id: "LAB-05-PC-19", labId: "LAB-005", status: "Available" },
    { id: "LAB-06-PC-05", labId: "LAB-006", status: "Available" },
    { id: "LAB-07-PC-03", labId: "LAB-007", status: "Under Maintenance" },
    { id: "LAB-07-PC-09", labId: "LAB-007", status: "Available" }
  ],
  bookings: [
    { id: "BK-25042", userName: "Alya Hassan", role: "Student", labId: "LAB-002", computerId: "PC-08", type: "Individual PC", date: "2025-06-18", time: "10:00–12:00", purpose: "CSF3133 UI prototype testing", status: "Pending" },
    { id: "BK-25041", userName: "Dr. Nur Aini", role: "Lecturer", labId: "LAB-005", computerId: "", type: "Entire lab", date: "2025-06-18", time: "14:00–16:00", purpose: "Database Systems practical assessment", status: "Pending" },
    { id: "BK-25039", userName: "Daniel Lim", role: "Student", labId: "LAB-003", computerId: "PC-12", type: "Individual PC", date: "2025-06-19", time: "08:00–10:00", purpose: "Final year project compilation", status: "Approved" },
    { id: "BK-25038", userName: "Dr. Nur Aini", role: "Lecturer", labId: "LAB-005", computerId: "", type: "Entire lab", date: "2025-06-20", time: "09:00–11:00", purpose: "Software Engineering lab workshop", status: "Approved" },
    { id: "BK-25035", userName: "Dr. Hafiz Rahman", role: "Lecturer", labId: "LAB-001", computerId: "", type: "Entire lab", date: "2025-06-20", time: "14:00–16:00", purpose: "Networking configuration session", status: "Approved" },
    { id: "BK-25032", userName: "Mei Wong", role: "Student", labId: "LAB-007", computerId: "PC-03", type: "Individual PC", date: "2025-06-21", time: "10:00–12:00", purpose: "Algorithm lab revision", status: "Rejected" },
    { id: "BK-25030", userName: "Amir Roslan", role: "Student", labId: "LAB-002", computerId: "PC-04", type: "Individual PC", date: "2025-06-22", time: "12:00–14:00", purpose: "Web development assignment", status: "Pending" },
    { id: "BK-25021", userName: "Alya Hassan", role: "Student", labId: "LAB-003", computerId: "PC-12", type: "Individual PC", date: "2025-06-12", time: "13:00–15:00", purpose: "Independent coding practice", status: "Rejected" },
    { id: "BK-25016", userName: "Dr. Hafiz Rahman", role: "Lecturer", labId: "LAB-001", computerId: "", type: "Entire lab", date: "2025-06-10", time: "08:00–10:00", purpose: "Operating Systems practical class", status: "Approved" }
  ],
  reports: [
    { id: "MR-1048", userName: "Alya Hassan", labId: "LAB-002", computerId: "PC-08", faultType: "Network", date: "2025-06-18", time: "9:02 AM", description: "Workstation cannot connect to the campus network. Restart did not resolve the issue.", status: "Submitted" },
    { id: "MR-1041", userName: "Daniel Lim", labId: "LAB-001", computerId: "PC-03", faultType: "Hardware", date: "2025-06-17", time: "2:15 PM", description: "Desktop shuts down unexpectedly during heavy compilation tasks.", status: "In Progress" },
    { id: "MR-1037", userName: "Dr. Nur Aini", labId: "LAB-005", computerId: "PC-19", faultType: "Software", date: "2025-06-16", time: "11:30 AM", description: "Installed IDE license expired and prompts for activation on startup.", status: "Resolved" },
    { id: "MR-1031", userName: "Mei Wong", labId: "LAB-003", computerId: "PC-12", faultType: "Display", date: "2025-06-15", time: "4:05 PM", description: "Monitor flickers intermittently when switching to full-screen presentation mode.", status: "Submitted" },
    { id: "MR-1028", userName: "Amir Roslan", labId: "LAB-001", computerId: "PC-02", faultType: "Keyboard", date: "2025-06-14", time: "10:20 AM", description: "Arrow keys and Enter key on the keyboard are unresponsive.", status: "In Progress" },
    { id: "MR-1022", userName: "Alya Hassan", labId: "LAB-005", computerId: "PC-19", faultType: "Power", date: "2025-06-10", time: "9:45 AM", description: "Loose power cable caused intermittent power loss. Replaced by technician.", status: "Resolved" }
  ],
  activities: [
    { title: "New booking request submitted", meta: "BK-25042 · Alya Hassan", time: "Today, 9:14 AM" },
    { title: "Maintenance report received", meta: "MR-1048 · Computer Laboratory 2", time: "Today, 8:52 AM" },
    { title: "Booking request approved", meta: "BK-25038 · Dr. Nur Aini", time: "Yesterday, 3:36 PM" },
    { title: "Computer status updated", meta: "LAB-07-PC-03 · Under Maintenance", time: "Yesterday, 2:20 PM" }
  ],
  inquiries: []
};

/* ---- Storage Helpers ---- */
function seedData() {
  if (localStorage.getItem("clms_version") !== STORAGE_VERSION) {
    Object.keys(KEYS).forEach(name => {
      localStorage.setItem(KEYS[name], JSON.stringify(DEMO_DATA[name]));
    });
    localStorage.setItem("clms_version", STORAGE_VERSION);
  }
}

function loadData(name) {
  const key = KEYS[name] || name;
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveData(name, value) {
  const key = KEYS[name] || name;
  localStorage.setItem(key, JSON.stringify(value));
}

function logActivity(title, meta) {
  const activities = loadData("activities");
  const nowTime = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  activities.unshift({ title, meta, time: `Today, ${nowTime}` });
  saveData("activities", activities.slice(0, 8));
}

seedData();

/* ---- Session / Auth Helpers ---- */
function getCurrentUser() {
  try {
    return JSON.parse(sessionStorage.getItem("clms_session"));
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  if (user) {
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    sessionStorage.setItem("clms_session", JSON.stringify(safeUser));
  } else {
    sessionStorage.removeItem("clms_session");
  }
}

function getInitials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || "").join("") || "U";
}

/* ---- Lookup & Formatting Helpers ---- */
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

function getLabById(labId) {
  return loadData("labs").find(lab => lab.id === labId) || null;
}

function getLabName(labId) {
  const lab = getLabById(labId);
  return lab ? lab.name : labId;
}

function getLabShort(labId) {
  const lab = getLabById(labId);
  return lab ? (lab.shortName || lab.name) : labId;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "-";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatLabRange(lab) {
  if (lab.minCap && lab.maxCap) return `${lab.minCap}–${lab.maxCap} computers`;
  return `${lab.capacity} computers`;
}

function makeSequentialId(prefix, collectionName, startNumber) {
  const items = loadData(collectionName);
  const maxNum = items.reduce((max, item) => {
    const match = String(item.id || "").match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, startNumber - 1);
  return `${prefix}-${maxNum + 1}`;
}

function badgeClass(status) {
  const map = {
    Available: "mint",
    Approved: "mint",
    Resolved: "mint",
    Pending: "amber",
    Occupied: "amber",
    Submitted: "amber",
    "In Progress": "blue",
    Rejected: "rose",
    "Under Maintenance": "rose",
    Student: "blue",
    Lecturer: "slate",
    Staff: "mint"
  };
  return `badge badge-${map[status] || "slate"}`;
}

/* ---- Toast Notification ---- */
let toastTimer;
function showToast(message, type = "") {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `toast show ${type}`.trim();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

/* ---- Modal Helpers ---- */
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add("open");
  const focusable = modal.querySelector("input, select, button, textarea");
  if (focusable) focusable.focus();
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("open");
}

/* ---- Global Page Initialisation ---- */
document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu toggle
  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Highlight current link in main nav & workspace bar
  const currentFile = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a, .workspace-links a, .sidebar-nav a").forEach(link => {
    const href = link.getAttribute("href");
    if (href === currentFile) link.classList.add("active");
  });

  // Update profile icon based on active session
  // Update header UI based on active session (all 11 pages)
  const user = getCurrentUser();
  const profileLink = document.querySelector(".profile-link");
  const userPill = document.querySelector(".user-pill");
  const headerActions = document.querySelector(".header-actions");
  const loginNavLink = document.querySelector('.main-nav a[href="login.html"]');

  if (user) {
    if (profileLink) {
      profileLink.classList.add("is-signed-in");
      profileLink.textContent = getInitials(user.name);
      profileLink.title = `${user.name} (${user.role}) — Click to open workspace`;
      profileLink.href = user.role === "Staff" ? "admin-dashboard.html" : "booking.html";
    }

    if (userPill) {
      userPill.textContent = `${user.name} · ${user.role}`;
    }

    // Hide "Login / Register" link while signed in
    if (loginNavLink) {
      loginNavLink.hidden = true;
    }

    // Add a Logout button before the mobile menu toggle (avoid duplicates)
    if (headerActions && !headerActions.querySelector(".btn-logout")) {
      const logoutBtn = document.createElement("button");
      logoutBtn.type = "button";
      logoutBtn.className = "btn-logout";
      logoutBtn.setAttribute("data-logout", "");
      logoutBtn.setAttribute("title", "Sign out of your account");
      logoutBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" y1="12" x2="9" y2="12"/>
        </svg>
        <span>Logout</span>`;

      const menuToggle = headerActions.querySelector(".menu-toggle");
      headerActions.insertBefore(logoutBtn, menuToggle || null);
    }
  } else {
    if (userPill) userPill.textContent = "Guest";
    if (loginNavLink) loginNavLink.hidden = false;
  }

  // Logout handler (event delegation works for navbar, sidebar & workspace bar)
  document.addEventListener("click", e => {
    const logoutTrigger = e.target.closest("[data-logout]");
    if (!logoutTrigger) return;
    e.preventDefault();
    setCurrentUser(null);
    showToast("You have been signed out.");
    setTimeout(() => { window.location.href = "login.html"; }, 350);
  });

  // Logout links
  document.querySelectorAll("[data-logout]").forEach(btn => {
    btn.addEventListener("click", e => {
      e.preventDefault();
      setCurrentUser(null);
      showToast("You have been signed out.");
      setTimeout(() => { window.location.href = "login.html"; }, 350);
    });
  });

  // Close modals via backdrop or [data-close-modal]
  document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", e => {
      if (e.target === backdrop) backdrop.classList.remove("open");
    });
  });
  document.querySelectorAll("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop.open").forEach(m => m.classList.remove("open"));
    }
  });
});