
/* ==========================================
   UMT COMPUTER LABORATORY MANAGEMENT SYSTEM
   SHARED JAVASCRIPT
========================================== */

const STORAGE_KEY = "umt_clms_multipage_v1";
const USER_KEY = "umt_clms_current_user_v1";

/* ==========================================
   SHARED FUNCTIONS
========================================== */

function getBookings() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveBookings(bookings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function getCurrentUser() {
    return localStorage.getItem(USER_KEY) || "UMT User";
}

function formatDate(date) {
    if (!date) return "-";

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-MY",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

/* ==========================================
   NAVIGATION AND FOOTER
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (menuToggle && mainNav) {
        menuToggle.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });
    }

    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    initBookingPage();
    initAdminBookingPage();

});

/* ==========================================
   BOOKING PAGE
========================================== */

function initBookingPage() {

    const bookingForm = document.getElementById("bookingForm");

    if (!bookingForm) return;

    const labs = [
        { id: "LAB1", capacity: 35 },
        { id: "LAB2", capacity: 35 },
        { id: "LAB3", capacity: 35 },
        { id: "LAB4", capacity: 50 },
        { id: "LAB5", capacity: 50 },
        { id: "LAB6", capacity: 50 },
        { id: "LAB7", capacity: 50 }
    ];

    const labSelect = document.getElementById("labSelect");
    const computerSelect = document.getElementById("computerSelect");
    const computerField = document.getElementById("computerField");
    const participantsField = document.getElementById("participantsField");
    const participants = document.getElementById("participants");
    const capacityNote = document.getElementById("capacityNote");
    const bookingType = document.getElementById("bookingType");
    const bookingDate = document.getElementById("bookingDate");
    const timeSlot = document.getElementById("timeSlot");
    const purpose = document.getElementById("purpose");
    const formMessage = document.getElementById("formMessage");

    const studentBtn = document.getElementById("studentBtn");
    const lecturerBtn = document.getElementById("lecturerBtn");

    let currentRole = "Student";
    let selectedDate = new Date();
    let calendarDate = new Date();

    /* Populate laboratories */

    labSelect.innerHTML = '<option value="">Select laboratory</option>';

    labs.forEach(lab => {
        labSelect.innerHTML += `
            <option value="${lab.id}">
                ${lab.id}
            </option>
        `;
    });

    function updateComputerList() {

        const selectedLab = labs.find(
            lab => lab.id === labSelect.value
        );

        computerSelect.innerHTML =
            '<option value="">Select computer</option>';

        if (!selectedLab) {
            capacityNote.textContent = "";
            return;
        }

        capacityNote.textContent =
            `Laboratory capacity: ${selectedLab.capacity} computers.`;

        for (let i = 1; i <= selectedLab.capacity; i++) {
            const computerID =
                `${selectedLab.id}-PC${String(i).padStart(2, "0")}`;

            computerSelect.innerHTML += `
                <option value="${computerID}">
                    ${computerID}
                </option>
            `;
        }
    }

    labSelect.addEventListener("change", updateComputerList);

    /* Role selection */

    function setRole(role) {

        currentRole = role;

        studentBtn.classList.toggle(
            "active",
            role === "Student"
        );

        lecturerBtn.classList.toggle(
            "active",
            role === "Lecturer"
        );

        if (role === "Student") {

            bookingType.textContent = "Individual Computer";

            computerField.style.display = "block";
            participantsField.style.display = "none";

            computerSelect.required = true;
            participants.required = false;

        } else {

            bookingType.textContent = "Laboratory Booking";

            computerField.style.display = "none";
            participantsField.style.display = "block";

            computerSelect.required = false;
            participants.required = true;
        }
    }

    studentBtn.addEventListener("click", () => {
        setRole("Student");
    });

    lecturerBtn.addEventListener("click", () => {
        setRole("Lecturer");
    });

    /* Calendar */

    const monthLabel = document.getElementById("monthLabel");
    const calendarGrid = document.getElementById("calendarGrid");

    function renderCalendar() {

        if (!monthLabel || !calendarGrid) return;

        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();

        monthLabel.textContent = calendarDate.toLocaleDateString(
            "en-MY",
            {
                month: "long",
                year: "numeric"
            }
        );

        calendarGrid.innerHTML = "";

        for (let i = 0; i < firstDay; i++) {
            calendarGrid.innerHTML += "<div></div>";
        }

        const bookings = getBookings();

        for (let day = 1; day <= totalDays; day++) {

            const date =
                `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

            const hasBooking = bookings.some(
                booking => booking.date === date
            );

            const isSelected =
                selectedDate.getFullYear() === year &&
                selectedDate.getMonth() === month &&
                selectedDate.getDate() === day;

            calendarGrid.innerHTML += `
                <button
                    type="button"
                    class="calendar-day
                    ${hasBooking ? "has-booking" : ""}
                    ${isSelected ? "selected" : ""}"
                    data-date="${date}">
                    ${day}
                </button>
            `;
        }

        calendarGrid.querySelectorAll("[data-date]").forEach(button => {

            button.addEventListener("click", () => {

                const parts = button.dataset.date.split("-");

                selectedDate = new Date(
                    Number(parts[0]),
                    Number(parts[1]) - 1,
                    Number(parts[2])
                );

                bookingDate.value = button.dataset.date;

                renderCalendar();
            });
        });
    }

    document.getElementById("prevMonth")?.addEventListener("click", () => {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById("nextMonth")?.addEventListener("click", () => {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    });

    bookingDate.value =
        selectedDate.toLocaleDateString("en-CA");

    bookingDate.addEventListener("change", () => {

        if (!bookingDate.value) return;

        const parts = bookingDate.value.split("-");

        selectedDate = new Date(
            Number(parts[0]),
            Number(parts[1]) - 1,
            Number(parts[2])
        );

        calendarDate = new Date(selectedDate);

        renderCalendar();
    });

    /* My Bookings */

    let bookingFilter = "All";

    function renderMyBookings() {

        const rows = document.getElementById("bookingRows");

        if (!rows) return;

        const user = getCurrentUser();

        const bookings = getBookings().filter(
            booking => booking.requester === user
        );

        const filtered = bookingFilter === "All"
            ? bookings
            : bookings.filter(
                booking => booking.status === bookingFilter
            );

        if (filtered.length === 0) {

            rows.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align:center;padding:25px;color:#788078">
                        No booking requests found.
                    </td>
                </tr>
            `;

            return;
        }

        rows.innerHTML = filtered.map(booking => `
            <tr>
                <td>${escapeHTML(booking.id)}</td>
                <td>
                    ${escapeHTML(booking.type)}
                    <br>
                    <small>${escapeHTML(booking.lab)}</small>
                    <br>
                    <small>${escapeHTML(booking.computer || "Full Laboratory")}</small>
                </td>
                <td>
                    ${formatDate(booking.date)}
                    <br>
                    ${escapeHTML(booking.time)}
                </td>
                <td>
                    <span class="status ${booking.status.toLowerCase()}">
                        ${escapeHTML(booking.status)}
                    </span>
                </td>
            </tr>
        `).join("");
    }

    document.querySelectorAll(".filter-btn[data-filter]").forEach(button => {

        button.addEventListener("click", () => {

            bookingFilter = button.dataset.filter;

            document.querySelectorAll(".filter-btn[data-filter]").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            renderMyBookings();
        });
    });

    /* Submit Booking */

    bookingForm.addEventListener("submit", event => {

        event.preventDefault();

        const selectedLab = labs.find(
            lab => lab.id === labSelect.value
        );

        if (!selectedLab) {
            formMessage.textContent = "Please select a laboratory.";
            return;
        }

        if (!bookingDate.value || !timeSlot.value || !purpose.value.trim()) {
            formMessage.textContent = "Please complete all required fields.";
            return;
        }

        if (bookingDate.value < new Date().toLocaleDateString("en-CA")) {
            formMessage.textContent = "Please select a future date.";
            return;
        }

        if (currentRole === "Student" && !computerSelect.value) {
            formMessage.textContent = "Please select a computer.";
            return;
        }

        if (currentRole === "Lecturer") {

            const number = Number(participants.value);

            if (!Number.isInteger(number) || number < 1) {
                formMessage.textContent = "Enter a valid number of participants.";
                return;
            }

            if (number > selectedLab.capacity) {
                formMessage.textContent =
                    "The number of participants exceeds laboratory capacity.";
                return;
            }
        }

        const bookings = getBookings();

        const newBooking = {
            id: "BK" + Date.now(),
            requester: getCurrentUser(),
            role: currentRole,
            type: currentRole === "Student"
                ? "Individual Computer"
                : "Laboratory Booking",
            lab: labSelect.value,
            computer: currentRole === "Student"
                ? computerSelect.value
                : "Full Laboratory",
            participants: currentRole === "Lecturer"
                ? Number(participants.value)
                : 1,
            date: bookingDate.value,
            time: timeSlot.value,
            purpose: purpose.value.trim(),
            status: "Pending"
        };

        bookings.push(newBooking);
        saveBookings(bookings);

        formMessage.textContent =
            "Booking request submitted successfully. Waiting for Staff approval.";

        bookingForm.reset();

        setRole("Student");

        renderCalendar();
        renderMyBookings();
    });

    setRole("Student");
    renderCalendar();
    renderMyBookings();
}

/* ==========================================
   ADMIN - MANAGE BOOKINGS PAGE
========================================== */

function initAdminBookingPage() {

    const requestRows = document.getElementById("requestRows");

    if (!requestRows) return;

    const capacities = [
        { lab: "LAB1", computers: 35 },
        { lab: "LAB2", computers: 35 },
        { lab: "LAB3", computers: 35 },
        { lab: "LAB4", computers: 50 },
        { lab: "LAB5", computers: 50 },
        { lab: "LAB6", computers: 50 },
        { lab: "LAB7", computers: 50 }
    ];

    let currentFilter = "All";

    const todayLabel = document.getElementById("todayLabel");

    if (todayLabel) {
        todayLabel.textContent = new Date().toLocaleDateString(
            "en-MY",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );
    }

    /* Capacity reference */

    const capacityGrid = document.getElementById("capacityGrid");

    if (capacityGrid) {

        capacityGrid.innerHTML = capacities.map(item => `
            <div class="capacity-card">
                <strong>${item.lab}</strong>
                <span>${item.computers} computers</span>
            </div>
        `).join("");
    }

    /* Update statistics */

    function updateStatistics(bookings) {

        const total = bookings.length;

        const pending = bookings.filter(
            booking => booking.status === "Pending"
        ).length;

        const approved = bookings.filter(
            booking => booking.status === "Approved"
        ).length;

        const rejected = bookings.filter(
            booking => booking.status === "Rejected"
        ).length;

        document.getElementById("totalCount").textContent = total;
        document.getElementById("pendingCount").textContent = pending;
        document.getElementById("approvedCount").textContent = approved;
        document.getElementById("rejectedCount").textContent = rejected;
    }

    /* Render requests */

    function renderRequests() {

        const bookings = getBookings();

        const searchInput = document.getElementById("searchInput");

        const searchTerm = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        let filtered = bookings;

        if (currentFilter !== "All") {
            filtered = filtered.filter(
                booking => booking.status === currentFilter
            );
        }

        if (searchTerm) {

            filtered = filtered.filter(booking => {

                const searchable = [
                    booking.id,
                    booking.requester,
                    booking.lab,
                    booking.computer,
                    booking.type,
                    booking.role
                ].join(" ").toLowerCase();

                return searchable.includes(searchTerm);
            });
        }

        updateStatistics(bookings);

        if (filtered.length === 0) {

            requestRows.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center;padding:25px;color:#788078">
                        No booking requests found.
                    </td>
                </tr>
            `;

        } else {

            requestRows.innerHTML = filtered.map(booking => {

                const isPending = booking.status === "Pending";

                return `
                    <tr>
                        <td>${escapeHTML(booking.id)}</td>

                        <td>
                            ${escapeHTML(booking.requester)}
                            <br>
                            <small>${escapeHTML(booking.role)}</small>
                        </td>

                        <td>
                            ${escapeHTML(booking.type)}
                            <br>
                            ${escapeHTML(booking.lab)}
                            <br>
                            <small>${escapeHTML(booking.computer || "Full Laboratory")}</small>
                            <br>
                            <small>${escapeHTML(booking.purpose)}</small>
                        </td>

                        <td>
                            ${formatDate(booking.date)}
                            <br>
                            ${escapeHTML(booking.time)}
                        </td>

                        <td>
                            <span class="status ${booking.status.toLowerCase()}">
                                ${escapeHTML(booking.status)}
                            </span>
                        </td>

                        <td>
                            ${isPending ? `
                                <button
                                    class="action-btn approve-btn"
                                    data-action="approve"
                                    data-id="${escapeHTML(booking.id)}">
                                    Approve
                                </button>

                                <button
                                    class="action-btn reject-btn"
                                    data-action="reject"
                                    data-id="${escapeHTML(booking.id)}">
                                    Reject
                                </button>
                            ` : `
                                <span style="color:#788078;font-size:11px">
                                    No action
                                </span>
                            `}
                        </td>
                    </tr>
                `;
            }).join("");
        }

        const resultCount = document.getElementById("resultCount");

        if (resultCount) {
            resultCount.textContent =
                `Showing ${filtered.length} of ${bookings.length} requests`;
        }
    }

    /* Filter buttons */

    document.querySelectorAll(".filter-tabs .filter-btn").forEach(button => {

        button.addEventListener("click", () => {

            currentFilter = button.dataset.filter;

            document.querySelectorAll(".filter-tabs .filter-btn").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            renderRequests();
        });
    });

    /* Search */

    document.getElementById("searchInput")?.addEventListener(
        "input",
        renderRequests
    );

    /* Approve and Reject */

    requestRows.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const bookingID = button.dataset.id;
        const action = button.dataset.action;

        const bookings = getBookings();

        const booking = bookings.find(
            item => item.id === bookingID
        );

        if (!booking || booking.status !== "Pending") return;

        if (action === "approve") {

            booking.status = "Approved";

            saveBookings(bookings);

            showToast("Booking request approved.");

        } else if (action === "reject") {

            booking.status = "Rejected";

            saveBookings(bookings);

            showToast("Booking request rejected.");
        }

        renderRequests();
    });

    /* Refresh */

    document.getElementById("refreshBtn")?.addEventListener(
        "click",
        () => {
            renderRequests();
            showToast("Booking requests refreshed.");
        }
    );

    renderRequests();
}
