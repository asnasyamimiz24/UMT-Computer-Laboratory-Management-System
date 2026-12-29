/* =========================================
1. GLOBAL SETTINGS
   Defines the storage keys and laboratory
   information used by the booking system.
========================================= */

const STORAGE_KEY = "umt_clms_bookings_v1";
const USER_KEY = "umt_clms_current_user_v1";
const COMPUTERS_STORAGE_KEY = "umt_clms_computers_v1";

// Defines the capacity of each computer laboratory.
const LAB_CAPACITIES = {
    "Lab 1": 35,
    "Lab 2": 35,
    "Lab 3": 35,
    "Lab 4": 50,
    "Lab 5": 50,
    "Lab 6": 50,
    "Lab 7": 50
};

// Stores the current calendar month and year.
let calendarMonth = new Date().getMonth();
let calendarYear = new Date().getFullYear();
let selectedCalendarDate = getTodayString();
// Stores the selected booking filters.
let bookingFilter = "All";
let adminFilter = "All";


/* =========================================
2. LOCAL STORAGE FUNCTIONS
   These functions save and retrieve booking
   records from the browser's local storage.
========================================= */

// Retrieves all saved bookings.
function getBookings() {
    try {
        const savedBookings = localStorage.getItem(STORAGE_KEY);
        return savedBookings ? JSON.parse(savedBookings) : [];
    } catch (error) {
        console.error("Unable to retrieve bookings:", error);
        return [];
    }
}

// Saves the updated booking list.
function saveBookings(bookings) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
        return true;
    } catch (error) {
        console.error("Unable to save bookings:", error);
        return false;
    }
}

// Retrieves the current user information.
function getCurrentUser() {
    try {
        const savedUser = localStorage.getItem(USER_KEY);

        if (savedUser) {
            return JSON.parse(savedUser);
        }
    } catch (error) {
        console.error("Unable to retrieve user:", error);
    }

    // Default user information for demonstration.
    return {
        name: "UMT User",
        role: "Student"
    };
}


/* =========================================
3. GENERAL HELPER FUNCTIONS
   Provides reusable functions for formatting
   data and displaying notifications.
========================================= */

// Escapes special HTML characters before inserting user data.
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];
    });
}

// Formats a date string into a readable date.
function formatDate(dateString) {
    if (!dateString) return "-";

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Returns today's date in YYYY-MM-DD format.
function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Generates a CSS class based on the booking status.
function getStatusClass(status) {
    const normalisedStatus = String(status || "").toLowerCase();

    if (normalisedStatus === "approved") return "status-approved";
    if (normalisedStatus === "rejected") return "status-rejected";

    return "status-pending";
}

// Displays a temporary notification message.
function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    window.setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);
}

// Displays a message inside the booking form.
function showFormMessage(message, type) {
    const messageBox = document.getElementById("formMessage");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = "form-message " + type;
    messageBox.style.display = "block";
}

// Updates the year displayed in the footer.
function updateFooterYear() {
    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}


/* =========================================
4. MOBILE NAVIGATION
   Opens and closes the navigation menu
   when the mobile toggle button is clicked.
========================================= */

function initMobileNavigation() {
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (!menuToggle || !mainNav) return;

    menuToggle.addEventListener("click", function () {
        mainNav.classList.toggle("open");

        const icon = menuToggle.querySelector("i");

        if (icon) {
            icon.classList.toggle("fa-bars");
            icon.classList.toggle("fa-xmark");
        }
    });
}


/* =========================================
5. BOOKING TYPE SELECTION
   Allows students to select individual
   computers and lecturers to reserve a lab.
========================================= */

function initBookingTypeSelection() {
    const studentBtn = document.getElementById("studentBtn");
    const lecturerBtn = document.getElementById("lecturerBtn");

    const bookingType = document.getElementById("bookingType");
    const computerField = document.getElementById("computerField");
    const computerSelect = document.getElementById("computerSelect");
    const participantsField = document.getElementById("participantsField");
    const participantsInput = document.getElementById("participants");

    if (!studentBtn || !lecturerBtn) return;

    // Changes the booking form based on the selected role.
    function setBookingType(type) {
        bookingType.value = type;

        studentBtn.classList.toggle("active", type === "Student");
        lecturerBtn.classList.toggle("active", type === "Lecturer");

        if (type === "Student") {
            computerField.classList.remove("hidden");
            participantsField.classList.add("hidden");

            computerSelect.required = true;
            participantsInput.required = false;
        } else {
            computerField.classList.add("hidden");
            participantsField.classList.remove("hidden");

            computerSelect.required = false;
            participantsInput.required = true;
        }
    }

    studentBtn.addEventListener("click", function () {
        setBookingType("Student");
    });

    lecturerBtn.addEventListener("click", function () {
        setBookingType("Lecturer");
    });

    setBookingType("Student");
}


/* =========================================
6. LABORATORY AND COMPUTER SELECTION
   Updates the available computer options
   based on the selected laboratory.
========================================= */

function initLaboratorySelection() {
    const labSelect = document.getElementById("labSelect");
    const computerSelect = document.getElementById("computerSelect");
    const capacityNote = document.getElementById("capacityNote");
    const participantsInput = document.getElementById("participants");

    if (!labSelect) return;

    labSelect.addEventListener("change", function () {
        const selectedLab = labSelect.value;
        const capacity = LAB_CAPACITIES[selectedLab];

        // Updates the laboratory capacity information.
        if (capacityNote) {
            capacityNote.textContent = capacity
                ? `Laboratory capacity: ${capacity} computers.`
                : "Select a laboratory to view its capacity.";
        }

        // Creates computer options for student bookings.
        if (computerSelect) {
            computerSelect.innerHTML =
                '<option value="">Select a computer</option>';

            if (capacity) {
                for (let number = 1; number <= capacity; number++) {
                    const option = document.createElement("option");

                    option.value = `Computer ${number}`;
                    option.textContent = `Computer ${number}`;

                    computerSelect.appendChild(option);
                }
            }
        }

        // Updates the maximum number of participants.
        if (participantsInput && capacity) {
            participantsInput.max = capacity;
        }
    });
}


/* =========================================
7. BOOKING CONFLICT CHECK
   Checks whether an existing booking has
   the same laboratory, date and time.
========================================= */

function hasBookingConflict(newBooking, bookings) {
    return bookings.some(function (booking) {
        // Rejected bookings do not block new requests.
        if (booking.status === "Rejected") return false;

        const sameLab = booking.lab === newBooking.lab;
        const sameDate = booking.date === newBooking.date;
        const sameTime = booking.time === newBooking.time;

        if (!sameLab || !sameDate || !sameTime) {
            return false;
        }

        // A lecturer reserves the entire laboratory.
        if (
            booking.bookingType === "Lecturer" ||
            newBooking.bookingType === "Lecturer"
        ) {
            return true;
        }

        // Students cannot request the same computer twice.
        return booking.computer === newBooking.computer;
    });
}


/* =========================================
8. BOOKING FORM SUBMISSION
   Validates the submitted information and
   saves a new booking request.
========================================= */

function initBookingForm() {
    const bookingForm = document.getElementById("bookingForm");

    if (!bookingForm) return;

    // Prevents users from selecting past booking dates.
    const bookingDate = document.getElementById("bookingDate");

    if (bookingDate) {
        bookingDate.min = getTodayString();
    }

    bookingForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const bookingType = document.getElementById("bookingType").value;
        const lab = document.getElementById("labSelect").value;
        const computer = document.getElementById("computerSelect").value;
        const date = document.getElementById("bookingDate").value;
        const time = document.getElementById("timeSlot").value;
        const purpose = document.getElementById("purpose").value.trim();

        const participantsInput = document.getElementById("participants");
        const participants = Number(participantsInput.value);

        const currentUser = getCurrentUser();
        const capacity = LAB_CAPACITIES[lab];

        // Validates the selected laboratory.
        if (!capacity) {
            showFormMessage("Please select a valid laboratory.", "error");
            return;
        }

        // Prevents past dates from being submitted.
        if (!date || date < getTodayString()) {
            showFormMessage("Please select a valid future date.", "error");
            return;
        }

        // Validates the booking purpose.
        if (!purpose) {
            showFormMessage("Please enter the purpose of booking.", "error");
            return;
        }

        // Validates student computer selection.
        if (bookingType === "Student" && !computer) {
            showFormMessage("Please select a computer.", "error");
            return;
        }

        // Validates lecturer participant information.
        if (bookingType === "Lecturer") {
            if (
                !Number.isInteger(participants) ||
                participants < 1 ||
                participants > capacity
            ) {
                showFormMessage(
                    `Participants must be between 1 and ${capacity}.`,
                    "error"
                );
                return;
            }
        }

        // Creates a new booking object.
        const newBooking = {
            id: "BK" + Date.now(),
            user: currentUser.name || "UMT User",
            role: bookingType,
            bookingType: bookingType,
            lab: lab,
            computer: bookingType === "Student" ? computer : "Full Laboratory",
            participants: bookingType === "Lecturer" ? participants : 1,
            date: date,
            time: time,
            purpose: purpose,
            status: "Pending",
            createdAt: new Date().toISOString()
        };

        // Retrieves existing records before saving.
        const bookings = getBookings();

        // Checks for a conflicting booking request.
        if (hasBookingConflict(newBooking, bookings)) {
            showFormMessage(
                "This laboratory, computer or time slot already has a booking request.",
                "error"
            );
            return;
        }

        // Adds the new booking to the saved records.
        bookings.push(newBooking);

        if (!saveBookings(bookings)) {
            showFormMessage("Unable to save the booking. Please try again.", "error");
            return;
        }

        // Updates the page after a successful submission.
        bookingForm.reset();
        initBookingTypeReset();

        showFormMessage(
            "Your booking request has been submitted successfully. Status: Pending.",
            "success"
        );

        renderMyBookings();
        renderCalendar();

        showToast("Booking request submitted successfully.");
    });
}

// Resets the form to the default student booking type.
function initBookingTypeReset() {
    const studentBtn = document.getElementById("studentBtn");
    const lecturerBtn = document.getElementById("lecturerBtn");
    const bookingType = document.getElementById("bookingType");

    const computerField = document.getElementById("computerField");
    const participantsField = document.getElementById("participantsField");
    const computerSelect = document.getElementById("computerSelect");
    const participantsInput = document.getElementById("participants");

    if (!studentBtn || !lecturerBtn) return;

    bookingType.value = "Student";
    studentBtn.classList.add("active");
    lecturerBtn.classList.remove("active");

    computerField.classList.remove("hidden");
    participantsField.classList.add("hidden");

    computerSelect.required = true;
    participantsInput.required = false;
}


/* =========================================
9. MY BOOKINGS TABLE
   Displays booking records belonging to
   the current user and applies status filters.
========================================= */

function renderMyBookings() {
    const bookingRows = document.getElementById("bookingRows");

    if (!bookingRows) return;

    const currentUser = getCurrentUser();

    // Retrieves bookings belonging to the current user.
    let bookings = getBookings().filter(function (booking) {
        return booking.user === currentUser.name;
    });

    // Applies the selected status filter.
    if (bookingFilter !== "All") {
        bookings = bookings.filter(function (booking) {
            return booking.status === bookingFilter;
        });
    }

    // Displays a message if there are no records.
    if (bookings.length === 0) {
        bookingRows.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    No booking records found.
                </td>
            </tr>
        `;
        return;
    }

    // Generates table rows from the booking records.
    bookingRows.innerHTML = bookings.map(function (booking) {
        return `
            <tr>
                <td>${escapeHTML(booking.id)}</td>
                <td>${escapeHTML(booking.lab)}</td>
                <td>${escapeHTML(booking.computer)}</td>
                <td>${formatDate(booking.date)}</td>
                <td>${escapeHTML(booking.time)}</td>
                <td>
                    <span class="status ${getStatusClass(booking.status)}">
                        ${escapeHTML(booking.status)}
                    </span>
                </td>
            </tr>
        `;
    }).join("");
}

// Initialises the status filter buttons for the user's bookings.
function initMyBookingFilters() {
    const filterButtons = document.querySelectorAll(
        ".table-heading [data-filter]"
    );

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            bookingFilter = button.dataset.filter || "All";

            document.querySelectorAll(".table-heading [data-filter]")
                .forEach(function (item) {
                    item.classList.toggle("active", item === button);
                });

            renderMyBookings();
        });
    });
}


/* =========================================
10. BOOKING CALENDAR
   Generates a monthly calendar and marks
   dates that contain booking requests.
========================================= */

function renderCalendar() {
    const calendarGrid = document.getElementById("calendarGrid");
    const monthLabel = document.getElementById("monthLabel");

    if (!calendarGrid || !monthLabel) return;

    const firstDay = new Date(
        calendarYear,
        calendarMonth,
        1
    ).getDay();

    const daysInMonth = new Date(
        calendarYear,
        calendarMonth + 1,
        0
    ).getDate();

    const monthName = new Date(
        calendarYear,
        calendarMonth
    ).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    monthLabel.textContent = monthName;

    const bookings = getBookings().filter(function (booking) {
        return booking.status === "Pending" ||
               booking.status === "Approved";
    });

    const today = getTodayString();

    let calendarHTML = "";

    // Adds empty spaces before the first day.
    for (let i = 0; i < firstDay; i++) {
        calendarHTML += `
            <span class="calendar-day empty"></span>
        `;
    }

    // Generates calendar days.
    for (let day = 1; day <= daysInMonth; day++) {

        const dateString =
            `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const dateBookings = bookings.filter(function (booking) {
            return booking.date === dateString;
        });

        const hasPending = dateBookings.some(function (booking) {
            return booking.status === "Pending";
        });

        const hasApproved = dateBookings.some(function (booking) {
            return booking.status === "Approved";
        });

        const isToday = dateString === today;
        const isSelected = dateString === selectedCalendarDate;

        let classes = "calendar-day";

        if (isToday) classes += " today";
        if (isSelected) classes += " selected";
        if (hasPending) classes += " has-pending";
        if (hasApproved) classes += " has-approved";

        calendarHTML += `
            <button
                type="button"
                class="${classes}"
                data-date="${dateString}"
                aria-pressed="${isSelected}"
                aria-label="${dateString}${dateBookings.length ? ", has bookings" : ""}"
            >
                <span class="day-number">${day}</span>

                <span class="day-indicators">
                    ${hasPending ? '<i class="pending-indicator"></i>' : ""}
                    ${hasApproved ? '<i class="approved-indicator"></i>' : ""}
                </span>
            </button>
        `;
    }

    calendarGrid.innerHTML = calendarHTML;

    // Handles date selection.
    calendarGrid.querySelectorAll("[data-date]").forEach(function (button) {

        button.addEventListener("click", function () {

            selectedCalendarDate = button.dataset.date;

            renderCalendar();
            renderSelectedDateBookings();
        });
    });

    renderSelectedDateBookings();
}


// Displays bookings for the selected date.
function renderSelectedDateBookings() {

    const selectedDateLabel = document.getElementById(
        "selectedDateLabel"
    );

    const selectedDateBookings = document.getElementById(
        "selectedDateBookings"
    );

    if (!selectedDateLabel || !selectedDateBookings) return;

    selectedDateLabel.textContent =
        "Bookings on " + formatDate(selectedCalendarDate);

    const bookings = getBookings().filter(function (booking) {

        return (
            booking.date === selectedCalendarDate &&
            (booking.status === "Pending" ||
             booking.status === "Approved")
        );

    });

    if (bookings.length === 0) {

        selectedDateBookings.innerHTML = `
            <p class="empty-state">
                No active bookings for this date.
            </p>
        `;

        return;
    }

    selectedDateBookings.innerHTML = bookings.map(function (booking) {

        return `
            <div class="calendar-booking-item">

                <div>
                    <strong>${escapeHTML(booking.lab)}</strong>

                    <p>
                        ${escapeHTML(booking.computer)}
                    </p>

                    <small>
                        ${escapeHTML(booking.time)}
                    </small>
                </div>

                <span class="status ${getStatusClass(booking.status)}">
                    ${escapeHTML(booking.status)}
                </span>

            </div>
        `;

    }).join("");
}


// Handles previous and next month navigation.
function initCalendarNavigation() {

    const previousButton = document.getElementById("prevMonth");
    const nextButton = document.getElementById("nextMonth");

    if (previousButton) {

        previousButton.addEventListener("click", function () {

            calendarMonth--;

            if (calendarMonth < 0) {
                calendarMonth = 11;
                calendarYear--;
            }

            renderCalendar();
        });
    }

    if (nextButton) {

        nextButton.addEventListener("click", function () {

            calendarMonth++;

            if (calendarMonth > 11) {
                calendarMonth = 0;
                calendarYear++;
            }

            renderCalendar();
        });
    }
}

/* =========================================
11. ADMIN BOOKING SUMMARY
   Calculates the number of booking requests
   based on their current status.
========================================= */

function renderAdminSummary() {
    const bookings = getBookings();

    const totalCount = document.getElementById("totalCount");
    const pendingCount = document.getElementById("pendingCount");
    const approvedCount = document.getElementById("approvedCount");
    const rejectedCount = document.getElementById("rejectedCount");

    if (totalCount) totalCount.textContent = bookings.length;

    if (pendingCount) {
        pendingCount.textContent = bookings.filter(
            booking => booking.status === "Pending"
        ).length;
    }

    if (approvedCount) {
        approvedCount.textContent = bookings.filter(
            booking => booking.status === "Approved"
        ).length;
    }

    if (rejectedCount) {
        rejectedCount.textContent = bookings.filter(
            booking => booking.status === "Rejected"
        ).length;
    }
}


/* =========================================
12. ADMIN BOOKING TABLE
   Displays all booking requests and allows
   staff to search and filter the records.
========================================= */

function renderAdminBookings() {
    const requestRows = document.getElementById("requestRows");

    if (!requestRows) return;

    let bookings = getBookings();

    const searchInput = document.getElementById("searchInput");
    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    // Applies the selected status filter.
    if (adminFilter !== "All") {
        bookings = bookings.filter(function (booking) {
            return booking.status === adminFilter;
        });
    }

    // Searches booking records using selected text.
    if (searchText) {
        bookings = bookings.filter(function (booking) {
            const searchableText = [
                booking.id,
                booking.user,
                booking.role,
                booking.lab,
                booking.computer,
                booking.purpose
            ].join(" ").toLowerCase();

            return searchableText.includes(searchText);
        });
    }

    // Displays a message if no records are found.
    if (bookings.length === 0) {
        requestRows.innerHTML = `
            <tr>
                <td colspan="10" class="empty-state">
                    No booking requests found.
                </td>
            </tr>
        `;
    } else {
        // Creates a table row for each booking request.
        requestRows.innerHTML = bookings.map(function (booking) {
            const isPending = booking.status === "Pending";

            return `
                <tr>
                    <td>${escapeHTML(booking.id)}</td>
                    <td>${escapeHTML(booking.user)}</td>
                    <td>${escapeHTML(booking.role)}</td>
                    <td>${escapeHTML(booking.lab)}</td>
                    <td>${escapeHTML(booking.computer)}</td>
                    <td>${formatDate(booking.date)}</td>
                    <td>${escapeHTML(booking.time)}</td>
                    <td>${escapeHTML(booking.purpose)}</td>
                    <td>
                        <span class="status ${getStatusClass(booking.status)}">
                            ${escapeHTML(booking.status)}
                        </span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button
                                type="button"
                                class="action-btn approve-btn"
                                data-action="approve"
                                data-id="${escapeHTML(booking.id)}"
                                ${!isPending ? "disabled" : ""}
                                aria-label="Approve booking">
                                <i class="fa-solid fa-check"></i>
                            </button>

                            <button
                                type="button"
                                class="action-btn reject-btn"
                                data-action="reject"
                                data-id="${escapeHTML(booking.id)}"
                                ${!isPending ? "disabled" : ""}
                                aria-label="Reject booking">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");
    }

    // Updates the number of displayed records.
    const resultCount = document.getElementById("resultCount");

    if (resultCount) {
        resultCount.textContent =
            `${bookings.length} booking request(s)`;
    }

    renderAdminSummary();
}


/* =========================================
13. ADMIN BOOKING ACTIONS
   Allows staff to approve or reject pending
   booking requests.
========================================= */

function initAdminBookingActions() {
    const requestRows = document.getElementById("requestRows");

    if (!requestRows) return;

    // Uses event delegation for dynamically generated buttons.
    requestRows.addEventListener("click", function (event) {
        const actionButton = event.target.closest("[data-action]");

        if (!actionButton || actionButton.disabled) return;

        const bookingId = actionButton.dataset.id;
        const action = actionButton.dataset.action;

        const bookings = getBookings();

        const selectedBooking = bookings.find(function (booking) {
            return booking.id === bookingId;
        });

        if (!selectedBooking) {
            showToast("Booking record not found.");
            return;
        }

        // Only pending requests can be updated.
        if (selectedBooking.status !== "Pending") {
            showToast("This booking has already been processed.");
            return;
        }

        // Updates the booking status after confirmation.
        const newStatus = action === "approve" ? "Approved" : "Rejected";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this booking request?`
        );

        if (!confirmed) return;

        selectedBooking.status = newStatus;
        selectedBooking.updatedAt = new Date().toISOString();

        if (!saveBookings(bookings)) {
            showToast("Unable to update the booking.");
            return;
        }

        // Refreshes the admin table and summary cards.
        renderAdminBookings();

        // Refreshes the calendar if it exists on the page.
        renderCalendar();

        showToast(`Booking ${newStatus.toLowerCase()} successfully.`);
    });
}


/* =========================================
14. ADMIN SEARCH AND FILTERS
   Handles the search field and status
   filter buttons on the admin page.
========================================= */

function initAdminControls() {
    const searchInput = document.getElementById("searchInput");
    const refreshButton = document.getElementById("refreshBtn");

    const filterButtons = document.querySelectorAll(
        ".admin-table-heading ~ .table-controls [data-filter], .table-controls [data-filter]"
    );

    // Updates the table whenever the search text changes.
    if (searchInput) {
        searchInput.addEventListener("input", function () {
            renderAdminBookings();
        });
    }

    // Changes the current status filter.
    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            adminFilter = button.dataset.filter || "All";

            filterButtons.forEach(function (item) {
                item.classList.toggle("active", item === button);
            });

            renderAdminBookings();
        });
    });

    // Refreshes the booking information.
    if (refreshButton) {
        refreshButton.addEventListener("click", function () {
            renderAdminBookings();
            renderCapacityCards();
            showToast("Booking information refreshed.");
        });
    }
}


/* =========================================
15. LABORATORY CAPACITY CARDS
   Displays the computer capacity for each
   of the seven laboratories.
========================================= */

function renderCapacityCards() {
    const capacityGrid = document.getElementById("capacityGrid");

    if (!capacityGrid) return;

    // Generates one card for each laboratory.
    capacityGrid.innerHTML = Object.entries(LAB_CAPACITIES)
        .map(function ([lab, capacity]) {
            return `
                <div class="capacity-card">
                    <h3>${escapeHTML(lab)}</h3>
                    <p>${capacity} Computers</p>
                </div>
            `;
        }).join("");
}


/* =============================================
16. MAINTENANCE REPORT MANAGEMENT
   Display the submitting reprts from lecturer 
   and student and handles saving, generate Ids.
================================================ */

const MAINTENANCE_STORAGE_KEY = "umt_clms_maintenance_reports_v1";

function getMaintenanceReports() {
    try {
        const reports = JSON.parse(
            localStorage.getItem(MAINTENANCE_STORAGE_KEY)
        );

        return Array.isArray(reports) ? reports : [];
    } catch (error) {
        console.error("Unable to read maintenance reports:", error);
        return [];
    }
}

function saveMaintenanceReports(reports) {
    localStorage.setItem(
        MAINTENANCE_STORAGE_KEY,
        JSON.stringify(reports)
    );
}

function generateMaintenanceReportId() {
    const reports = getMaintenanceReports();

    const nextNumber = reports.length + 1;

    return "MR-" + String(Date.now()).slice(-6) +
           "-" + String(nextNumber).padStart(2, "0");
}

function renderMaintenanceReports() {
    const tableBody = document.getElementById("maintenanceRows");

    if (!tableBody) return;

    const reports = getMaintenanceReports();

    if (reports.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="3" class="empty-state">
                    No maintenance reports found.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = reports.map(function (report) {

        let statusClass = "submitted";

        if (report.status === "In Progress") {
            statusClass = "in-progress";
        } else if (report.status === "Resolved") {
            statusClass = "resolved";
        }

        return `
            <tr>
                <td>
                    <strong>${escapeHTML(report.id)}</strong>
                </td>

                <td>
                    ${escapeHTML(report.lab)}
                    / ${escapeHTML(report.computer)}
                </td>

                <td>
                    <span class="maintenance-status ${statusClass}">
                        ${escapeHTML(report.status)}
                    </span>
                </td>
            </tr>
        `;

    }).join("");
}

function initMaintenanceReportForm() {
    const form = document.getElementById("maintenanceForm");

    if (!form) return;

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const lab = document.getElementById("maintenanceLab").value;
        const computer = document.getElementById("computerId").value.trim();
        const faultType = document.getElementById("faultType").value;
        const description = document.getElementById("faultDescription").value.trim();

        const message = document.getElementById("maintenanceMessage");

        if (!lab || !computer || !faultType || !description) {
            message.className = "form-message error";
            message.textContent = "Please complete all required fields.";
            return;
        }

        const reports = getMaintenanceReports();

        const newReport = {
            id: generateMaintenanceReportId(),
            lab: lab,
            computer: computer,
            faultType: faultType,
            description: description,
            status: "Submitted",
            createdAt: new Date().toISOString()
        };

        reports.unshift(newReport);

        saveMaintenanceReports(reports);

        renderMaintenanceReports();

        message.className = "form-message success";
        message.textContent =
            "Maintenance report submitted successfully. Report ID: " +
            newReport.id;

        form.reset();
    });
}

if (document.body.dataset.page === "maintenance") {
    initMaintenanceReportForm();
    renderMaintenanceReports();
}

/* ==============================================
17. PERSON 3: ADMIN DASHBOARD, LABS & REPORTS
   Staff pages: dashboard summary, add/edit/delete
   laboratories and computers, and maintenance
   report status updates.
================================================= */

const LABS_STORAGE_KEY = "umt_clms_labs_v1";

// Only staff can open the pages in this section.
if (["admin-dashboard", "admin-labs", "admin-reports"].includes(document.body.dataset.page)) {
    if (getCurrentUser().role !== "Staff") {
        window.location.replace("login.html");
    }
}

// --- Storage ---
function getComputers() {
    const saved = localStorage.getItem(COMPUTERS_STORAGE_KEY);
    if (saved) return JSON.parse(saved);

    const defaults = [
        { id: "LAB-01-PC-01", lab: "Lab 1", status: "Available" },
        { id: "LAB-01-PC-02", lab: "Lab 1", status: "Occupied" },
        { id: "LAB-02-PC-04", lab: "Lab 2", status: "Under Maintenance" },
        { id: "LAB-04-PC-14", lab: "Lab 4", status: "Occupied" },
        { id: "LAB-07-PC-03", lab: "Lab 7", status: "Under Maintenance" }
    ];
    saveComputers(defaults);
    return defaults;
}

function saveComputers(computers) {
    localStorage.setItem(COMPUTERS_STORAGE_KEY, JSON.stringify(computers));
}

function getLabs() {
    const saved = localStorage.getItem(LABS_STORAGE_KEY);
    if (saved) return JSON.parse(saved);

    const details = [
        ["Block A, Level 1", "Desktop PCs, Projector"],
        ["Block A, Level 2", "Desktop PCs, Projector"],
        ["Block B, Level 1", "Desktop PCs, Smart display"],
        ["Block B, Level 2", "Desktop PCs, Air conditioning"],
        ["Block C, Level 1", "Desktop PCs, Projector"],
        ["Block C, Level 2", "Desktop PCs, Printer"],
        ["Block D, Level 1", "Desktop PCs, Smart display"]
    ];

    return details.map(function (item, index) {
        const id = "Lab " + (index + 1);
        return {
            id: id,
            name: "Computer Laboratory " + (index + 1),
            location: item[0],
            capacity: LAB_CAPACITIES[id],
            facilities: item[1]
        };
    });
}

function saveLabs(labs) {
    localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(labs));
}

// --- Small helpers ---
function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function countStatus(list, status) {
    return list.filter(item => item.status === status).length;
}

function getReportStatusClass(status) {
    if (status === "In Progress") return "in-progress";
    if (status === "Resolved") return "resolved";
    return "submitted";
}

function emptyRow(columns, text) {
    return `<tr><td colspan="${columns}" class="empty-state">${text}</td></tr>`;
}

// Fills a <select> with the laboratory records.
function fillLabOptions(selectId, firstValue, firstText) {
    const select = document.getElementById(selectId);
    const current = select.value;

    select.innerHTML = `<option value="${firstValue}">${firstText}</option>` +
        getLabs().map(lab =>
            `<option value="${escapeHTML(lab.id)}">${escapeHTML(lab.name)}</option>`
        ).join("");

    select.value = current || firstValue;
}

// --- 1. Admin Dashboard ---
function initAdminDashboard() {
    const labs = getLabs();
    const computers = getComputers();
    const bookings = getBookings();
    const reports = getMaintenanceReports();

    setText("totalLabs", labs.length);
    setText("totalCapacity", labs.reduce((total, lab) => total + lab.capacity, 0));
    setText("pendingBookings", countStatus(bookings, "Pending"));
    setText("openReports", reports.length - countStatus(reports, "Resolved"));
    setText("availableComputers", countStatus(computers, "Available"));
    setText("occupiedComputers", countStatus(computers, "Occupied"));
    setText("maintenanceComputers", countStatus(computers, "Under Maintenance"));

    document.getElementById("capacityList").innerHTML = labs.map(lab => `
        <div class="list-row">
            <strong>${escapeHTML(lab.name)}</strong>
            <span>${lab.capacity} computers</span>
        </div>
    `).join("");

    const activities = bookings.map(b => ({
        title: "Booking request (" + b.status + ")",
        detail: b.id + " - " + b.lab,
        date: b.createdAt || ""
    })).concat(reports.map(r => ({
        title: "Maintenance report (" + r.status + ")",
        detail: r.id + " - " + r.lab,
        date: r.createdAt || ""
    })));

    // Newest first.
    activities.sort((a, b) => b.date.localeCompare(a.date));

    document.getElementById("activityList").innerHTML = activities.slice(0, 6).map(a => `
        <div class="list-row">
            <strong>${escapeHTML(a.title)}</strong>
            <span>${escapeHTML(a.detail)}</span>
        </div>
    `).join("") || '<p class="empty-state">No activities yet.</p>';
}

// --- 2. Manage Laboratories & Computers ---
let editingLabId = null;
let editingComputer = null;

function renderLabsTable() {
    const labs = getLabs();
    setText("labTotalLabs", labs.length);

    document.getElementById("labTableBody").innerHTML = labs.map(lab => `
        <tr>
            <td>${escapeHTML(lab.id)}</td>
            <td><strong>${escapeHTML(lab.name)}</strong></td>
            <td>${escapeHTML(lab.location)}</td>
            <td>${lab.capacity}</td>
            <td>${escapeHTML(lab.facilities)}</td>
            <td>
                <div class="action-buttons">
                    <button type="button" class="action-btn edit-btn" data-edit-lab="${escapeHTML(lab.id)}">Edit</button>
                    <button type="button" class="action-btn reject-btn" data-delete-lab="${escapeHTML(lab.id)}">Delete</button>
                </div>
            </td>
        </tr>
    `).join("") || emptyRow(6, "No laboratory records.");

    fillLabOptions("computerLab", "", "Select a laboratory");
    fillLabOptions("filterLab", "All", "All Laboratories");
}

function renderComputersTable() {
    const all = getComputers();
    setText("labTotalComputers", all.length);
    setText("labAvailableComputers", countStatus(all, "Available"));
    setText("labMaintenanceComputers", countStatus(all, "Under Maintenance"));

    const lab = document.getElementById("filterLab").value;
    const status = document.getElementById("filterStatus").value;
    const search = document.getElementById("searchComputer").value.trim().toLowerCase();

    const computers = all.filter(c =>
        (lab === "All" || c.lab === lab) &&
        (status === "All" || c.status === status) &&
        c.id.toLowerCase().includes(search)
    );

    document.getElementById("computerTableBody").innerHTML = computers.map((c, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(c.lab)}</td>
            <td><strong>${escapeHTML(c.id)}</strong></td>
            <td>${escapeHTML(c.status)}</td>
            <td>
                <div class="action-buttons">
                    <button type="button" class="action-btn edit-btn" data-edit="${all.indexOf(c)}">Edit</button>
                    <button type="button" class="action-btn reject-btn" data-delete="${all.indexOf(c)}">Delete</button>
                </div>
            </td>
        </tr>
    `).join("") || emptyRow(5, "No computer records available.");
}

// Returns a form to "Add" mode.
function resetLabForm() {
    editingLabId = null;
    document.getElementById("labForm").reset();
    setText("labSubmit", "Add Laboratory");
    document.getElementById("labCancel").classList.add("hidden");
}

function resetComputerForm() {
    editingComputer = null;
    document.getElementById("addComputerForm").reset();
    setText("computerSubmit", "Add Computer");
    document.getElementById("computerCancel").classList.add("hidden");
}

function initAdminLabs() {
    const labForm = document.getElementById("labForm");
    const computerForm = document.getElementById("addComputerForm");

    // Tabs
    const tabs = document.querySelectorAll("[data-tab]");
    tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            tabs.forEach(function (item) {
                item.classList.toggle("active", item === tab);
                document.getElementById(item.dataset.tab).classList.toggle("hidden", item !== tab);
            });
        });
    });

    // Add or update a laboratory
    labForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const labs = getLabs();
        const data = {
            name: document.getElementById("labName").value.trim(),
            location: document.getElementById("labLocation").value.trim(),
            capacity: Number(document.getElementById("labCapacity").value),
            facilities: document.getElementById("labFacilities").value.trim()
        };

        if (!data.name || !data.location || !data.facilities) {
            showToast("Please complete all fields.");
            return;
        }

        if (editingLabId) {
            Object.assign(labs.find(lab => lab.id === editingLabId), data);
        } else {
            const numbers = labs.map(lab => Number(lab.id.replace("Lab ", "")));
            data.id = "Lab " + (Math.max(0, ...numbers) + 1);
            labs.push(data);
        }

        saveLabs(labs);
        showToast(editingLabId ? "Laboratory updated." : "Laboratory added.");
        resetLabForm();
        renderLabsTable();
    });

    document.getElementById("labTableBody").addEventListener("click", function (event) {
        const editId = event.target.dataset.editLab;
        const deleteId = event.target.dataset.deleteLab;

        if (editId) {
            const lab = getLabs().find(item => item.id === editId);
            editingLabId = editId;
            document.getElementById("labName").value = lab.name;
            document.getElementById("labLocation").value = lab.location;
            document.getElementById("labCapacity").value = lab.capacity;
            document.getElementById("labFacilities").value = lab.facilities;
            setText("labSubmit", "Save Changes");
            document.getElementById("labCancel").classList.remove("hidden");
            labForm.scrollIntoView();
        }

        if (deleteId) {
            if (getComputers().some(c => c.lab === deleteId)) {
                showToast("Delete or move the computers in " + deleteId + " first.");
            } else if (confirm("Delete " + deleteId + "?")) {
                saveLabs(getLabs().filter(lab => lab.id !== deleteId));
                resetLabForm();
                renderLabsTable();
                showToast("Laboratory deleted.");
            }
        }
    });

    // Add or update a computer
    computerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const computers = getComputers();
        const data = {
            id: document.getElementById("computerId").value.trim().toUpperCase(),
            lab: document.getElementById("computerLab").value,
            status: document.getElementById("computerStatus").value
        };

        const duplicate = computers.some((c, index) =>
            index !== editingComputer && c.lab === data.lab && c.id === data.id
        );

        if (!data.id || duplicate) {
            showToast(duplicate ? "Computer ID already exists in " + data.lab : "Please enter a computer ID.");
            return;
        }

        if (editingComputer === null) {
            computers.push(data);
        } else {
            computers[editingComputer] = data;
        }

        saveComputers(computers);
        showToast(editingComputer === null ? "Computer added." : "Computer updated.");
        resetComputerForm();
        renderComputersTable();
    });

    document.getElementById("computerTableBody").addEventListener("click", function (event) {
        const editIndex = event.target.dataset.edit;
        const deleteIndex = event.target.dataset.delete;
        const computers = getComputers();

        if (editIndex !== undefined) {
            const computer = computers[editIndex];
            editingComputer = Number(editIndex);
            document.getElementById("computerLab").value = computer.lab;
            document.getElementById("computerId").value = computer.id;
            document.getElementById("computerStatus").value = computer.status;
            setText("computerSubmit", "Save Changes");
            document.getElementById("computerCancel").classList.remove("hidden");
            computerForm.scrollIntoView();
        }

        if (deleteIndex !== undefined && confirm("Delete " + computers[deleteIndex].id + "?")) {
            computers.splice(Number(deleteIndex), 1);
            saveComputers(computers);
            resetComputerForm();
            renderComputersTable();
            showToast("Computer deleted.");
        }
    });

    document.getElementById("labCancel").addEventListener("click", resetLabForm);
    document.getElementById("computerCancel").addEventListener("click", resetComputerForm);
    document.getElementById("filterLab").addEventListener("change", renderComputersTable);
    document.getElementById("filterStatus").addEventListener("change", renderComputersTable);
    document.getElementById("searchComputer").addEventListener("input", renderComputersTable);

    renderLabsTable();
    renderComputersTable();
}

// --- 3. Manage Maintenance Reports ---
let selectedReportId = null;

function renderAdminReports() {
    const all = getMaintenanceReports();

    setText("reportTotal", all.length);
    setText("reportSubmitted", countStatus(all, "Submitted"));
    setText("reportInProgress", countStatus(all, "In Progress"));
    setText("reportResolved", countStatus(all, "Resolved"));

    const search = document.getElementById("reportSearch").value.trim().toLowerCase();
    const lab = document.getElementById("reportLabFilter").value;
    const status = document.getElementById("reportStatusFilter").value;

    const reports = all.filter(r =>
        (lab === "All" || r.lab === lab) &&
        (status === "All" || r.status === status) &&
        (r.id.toLowerCase().includes(search) || r.computer.toLowerCase().includes(search))
    );

    document.getElementById("maintenanceReportTable").innerHTML = reports.map(r => `
        <tr>
            <td><strong>${escapeHTML(r.id)}</strong></td>
            <td>${escapeHTML(r.lab)}</td>
            <td>${escapeHTML(r.computer)}</td>
            <td>${escapeHTML(r.faultType)}</td>
            <td>${formatDate((r.createdAt || "").split("T")[0])}</td>
            <td><span class="maintenance-status ${getReportStatusClass(r.status)}">${escapeHTML(r.status)}</span></td>
            <td><button type="button" class="action-btn edit-btn" data-view="${escapeHTML(r.id)}">View</button></td>
        </tr>
    `).join("") || emptyRow(7, "No maintenance reports available.");
}

function showReportDetails() {
    const report = getMaintenanceReports().find(r => r.id === selectedReportId);
    if (!report) return;

    document.getElementById("noReport").classList.add("hidden");
    document.getElementById("reportDetails").classList.remove("hidden");

    document.getElementById("reportInfo").innerHTML = `
        <p><strong>${escapeHTML(report.id)}</strong></p>
        <p>Location: ${escapeHTML(report.lab)} / ${escapeHTML(report.computer)}</p>
        <p>Fault type: ${escapeHTML(report.faultType)}</p>
        <p>Description: ${escapeHTML(report.description)}</p>
    `;
    document.getElementById("newStatus").value = report.status;
}

function initAdminReports() {
    fillLabOptions("reportLabFilter", "All", "All Laboratories");

    document.getElementById("reportSearch").addEventListener("input", renderAdminReports);
    document.getElementById("reportLabFilter").addEventListener("change", renderAdminReports);
    document.getElementById("reportStatusFilter").addEventListener("change", renderAdminReports);

    document.getElementById("maintenanceReportTable").addEventListener("click", function (event) {
        if (event.target.dataset.view) {
            selectedReportId = event.target.dataset.view;
            showReportDetails();
        }
    });

    document.getElementById("updateStatusBtn").addEventListener("click", function () {
        const reports = getMaintenanceReports();
        const report = reports.find(r => r.id === selectedReportId);
        if (!report) return;

        report.status = document.getElementById("newStatus").value;
        saveMaintenanceReports(reports);

        // A resolved fault makes the matching computer available again.
        if (report.status === "Resolved") {
            const computers = getComputers();
            const computer = computers.find(c =>
                c.lab === report.lab &&
                c.id === report.computer.toUpperCase() &&
                c.status === "Under Maintenance"
            );
            if (computer) {
                computer.status = "Available";
                saveComputers(computers);
            }
        }

        renderAdminReports();
        showToast(`Report ${report.id} marked as ${report.status}`);
    });

    renderAdminReports();
}

/* =========================================
18. LOGIN & REGISTER PAGE
   Handles role selection, login validation,
   and new account registration.
========================================= */

const ACCOUNTS_KEY = "umt_clms_accounts_v1";

// Sample accounts for demonstration.
const DEMO_ACCOUNTS = [
    { id: "S77777", name: "Asna Syamimi Binti Zaina", email: "s77777@ocean.umt.edu.my", role: "Student", password: "1234" },
    { id: "LEC-2041", name: "Dr. Siti Rahman", email: "siti.rahman@umt.edu.my", role: "Lecturer", password: "1234" },
    { id: "STF-001", name: "En. Mohd Hafiz", email: "staff.lab@umt.edu.my", role: "Staff", password: "1234" }
];

// ID format for each role.
const ID_RULES = {
    Student: /^S\d{4,6}$/,
    Lecturer: /^LEC-\d{3,5}$/,
    Staff: /^STF-\d{3,5}$/
};

const selectedRole = { login: "Student", register: "Student" };

function getAccounts() {
    const saved = localStorage.getItem(ACCOUNTS_KEY);
    return saved ? JSON.parse(saved) : DEMO_ACCOUNTS.slice();
}

function showMessage(id, text, type) {
    const box = document.getElementById(id);
    box.textContent = text;
    box.className = "form-message " + type;
}

// Saves the signed-in user, then opens the page for that role.
function signIn(account) {
    localStorage.setItem(USER_KEY, JSON.stringify({
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role
    }));
    window.location.href = account.role === "Staff" ? "admin-dashboard.html" : "booking.html";
}

function initLoginPage() {
    // Role buttons
    ["login", "register"].forEach(function (form) {
        const buttons = document.querySelectorAll("#" + form + "Roles .role-btn");

        buttons.forEach(function (button) {
            button.addEventListener("click", function () {
                selectedRole[form] = button.dataset.role;
                buttons.forEach(function (item) {
                    item.classList.toggle("active", item === button);
                });
            });
        });
    });

    // Opening this page (including from "Logout") signs the user out.
    localStorage.removeItem(USER_KEY);

    document.getElementById("loginForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const user = document.getElementById("loginUser").value.trim().toLowerCase();
        const password = document.getElementById("loginPass").value;

        const account = getAccounts().find(function (a) {
            return a.id.toLowerCase() === user || a.email.toLowerCase() === user;
        });

        if (!account || account.password !== password) {
            showMessage("loginFormMessage", "Wrong ID/email or password.", "error");
        } else if (account.role !== selectedRole.login) {
            showMessage("loginFormMessage", "This account is not a " + selectedRole.login + " account.", "error");
        } else {
            signIn(account);
        }
    });

    document.getElementById("registerForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const role = selectedRole.register;
        const name = document.getElementById("regName").value.trim();
        const id = document.getElementById("regId").value.trim().toUpperCase();
        const email = document.getElementById("regEmail").value.trim().toLowerCase();
        const password = document.getElementById("regPass").value;
        const confirmPassword = document.getElementById("regConfirm").value;
        const accounts = getAccounts();
        let error = "";

        if (!name) {
            error = "Please enter your full name.";
        } else if (!ID_RULES[role].test(id)) {
            error = "Invalid ID. Use S77777 (Student), LEC-0001 (Lecturer) or STF-001 (Staff).";
        } else if (!email.endsWith("@umt.edu.my") && !email.endsWith("@ocean.umt.edu.my")) {
            error = "Please use your UMT email.";
        } else if (password !== confirmPassword) {
            error = "Passwords do not match.";
        } else if (accounts.some(function (a) { return a.id === id || a.email === email; })) {
            error = "This ID or email is already registered.";
        }

        if (error) {
            showMessage("registerFormMessage", error, "error");
            return;
        }

        const account = { id: id, name: name, email: email, role: role, password: password };
        accounts.push(account);
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        signIn(account);
    });
}

/* =========================================
19. PAGE INITIALISATION
   Detects the current page and starts only
   the functions required for that page.
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Runs common functions on all pages.
    initMobileNavigation();
    updateFooterYear();

    // Starts functions used on the booking page.
    if (document.body.dataset.page === "booking") {
        initBookingTypeSelection();
        initLaboratorySelection();
        initBookingForm();
        initCalendarNavigation();
        initMyBookingFilters();

        renderMyBookings();
        renderCalendar();
    }

    // Starts functions used on the admin booking page.
    if (document.body.dataset.page === "admin-bookings") {
        initAdminControls();
        initAdminBookingActions();

        renderAdminBookings();
        renderCapacityCards();
    }

    // Starts functions used on Person 3's admin pages.
    if (document.body.dataset.page === "admin-dashboard") {
        initAdminDashboard();
    }
    if (document.body.dataset.page === "admin-labs") {
        initAdminLabs();
    }
    if (document.body.dataset.page === "admin-reports") {
        initAdminReports();
    }

    // Starts functions used on the login & register page.
    if (document.body.dataset.page === "login") {
        initLoginPage();
    }
});
