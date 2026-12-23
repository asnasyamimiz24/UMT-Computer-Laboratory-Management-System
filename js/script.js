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
   Manages the computer inventory, admin
   dashboard summary, lab/computer CRUD, and
   maintenance report status updates.
================================================= */

// --- Computer Inventory Storage ---
function getComputers() {
    try {
        const saved = localStorage.getItem(COMPUTERS_STORAGE_KEY);
        if (saved) return JSON.parse(saved);
    } catch (e) {
        console.error("Unable to load computers:", e);
    }
    // Sample starter data matching the proposal wireframes
    const defaults = [
        { id: "LAB-01-PC-01", lab: "Lab 1", status: "Available" },
        { id: "LAB-01-PC-02", lab: "Lab 1", status: "Occupied" },
        { id: "LAB-02-PC-04", lab: "Lab 2", status: "Under Maintenance" },
        { id: "LAB-04-PC-14", lab: "Lab 4", status: "Occupied" },
        { id: "LAB-07-PC-03", lab: "Lab 7", status: "Under Maintenance" }
    ];
    localStorage.setItem(COMPUTERS_STORAGE_KEY, JSON.stringify(defaults));
    return defaults;
}

function saveComputers(computers) {
    localStorage.setItem(COMPUTERS_STORAGE_KEY, JSON.stringify(computers));
}

// --- 1. Admin Dashboard ---
function initAdminDashboard() {
    const computers = getComputers();
    const bookings = getBookings();
    const reports = getMaintenanceReports();

    const setEl = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setEl("totalLabs", Object.keys(LAB_CAPACITIES).length);
    setEl("totalComputers", computers.length);
    setEl("pendingBookings", bookings.filter(b => b.status === "Pending").length);
    setEl("totalReports", reports.length);

    setEl("availableComputers", computers.filter(c => c.status === "Available").length);
    setEl("occupiedComputers", computers.filter(c => c.status === "Occupied").length);
    setEl("maintenanceComputers", computers.filter(c => c.status === "Under Maintenance").length);

    const tbody = document.getElementById("recentReportsTable");
    if (!tbody) return;

    if (reports.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No maintenance reports available.</td></tr>`;
        return;
    }

    tbody.innerHTML = reports.slice(0, 5).map(r => {
        let statusClass = "submitted";
        if (r.status === "In Progress") statusClass = "in-progress";
        if (r.status === "Resolved") statusClass = "resolved";
        return `
            <tr>
                <td><strong>${escapeHTML(r.id)}</strong></td>
                <td>${escapeHTML(r.lab)}</td>
                <td>${escapeHTML(r.computer)}</td>
                <td>${escapeHTML(r.faultType)}</td>
                <td><span class="maintenance-status ${statusClass}">${escapeHTML(r.status)}</span></td>
            </tr>
        `;
    }).join("");
}

// --- 2. Manage Laboratories & Computers ---
function renderComputersTable() {
    const tbody = document.getElementById("computerTableBody");
    if (!tbody) return;

    let computers = getComputers();

    // Update summary cards
    const setEl = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };
    setEl("labTotalComputers", computers.length);
    setEl("labAvailableComputers", computers.filter(c => c.status === "Available").length);
    setEl("labMaintenanceComputers", computers.filter(c => c.status === "Under Maintenance").length);

    // Apply filters
    const filterLab = document.getElementById("filterLab")?.value || "All";
    const filterStatus = document.getElementById("filterStatus")?.value || "All";
    const search = (document.getElementById("searchComputer")?.value || "").trim().toLowerCase();

    if (filterLab !== "All") computers = computers.filter(c => c.lab === filterLab);
    if (filterStatus !== "All") computers = computers.filter(c => c.status === filterStatus);
    if (search) computers = computers.filter(c => c.id.toLowerCase().includes(search));

    if (computers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No computer records available.</td></tr>`;
        return;
    }

    tbody.innerHTML = computers.map((c, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td>${escapeHTML(c.lab)}</td>
            <td><strong>${escapeHTML(c.id)}</strong></td>
            <td>
                <select class="status-select" data-comp-id="${escapeHTML(c.id)}" data-comp-lab="${escapeHTML(c.lab)}">
                    <option value="Available" ${c.status === "Available" ? "selected" : ""}>Available</option>
                    <option value="Occupied" ${c.status === "Occupied" ? "selected" : ""}>Occupied</option>
                    <option value="Under Maintenance" ${c.status === "Under Maintenance" ? "selected" : ""}>Under Maintenance</option>
                </select>
            </td>
            <td>
                <button type="button" class="action-btn reject-btn" data-delete-comp="${escapeHTML(c.id)}" data-delete-lab="${escapeHTML(c.lab)}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

function initAdminLabs() {
    const form = document.getElementById("addComputerForm");
    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            const lab = document.getElementById("computerLab").value;
            const id = document.getElementById("computerId").value.trim().toUpperCase();
            const status = document.getElementById("computerStatus").value;

            const computers = getComputers();
            if (computers.some(c => c.lab === lab && c.id.toUpperCase() === id)) {
                showToast("Computer ID already exists in " + lab);
                return;
            }
            computers.push({ id, lab, status });
            saveComputers(computers);
            form.reset();
            renderComputersTable();
            showToast("Computer added successfully.");
        });
    }

    ["filterLab", "filterStatus", "searchComputer"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(id === "searchComputer" ? "input" : "change", renderComputersTable);
    });

    const tbody = document.getElementById("computerTableBody");
    if (tbody) {
        tbody.addEventListener("change", function (e) {
            if (e.target.matches("[data-comp-id]")) {
                const id = e.target.dataset.compId;
                const lab = e.target.dataset.compLab;
                const computers = getComputers();
                const comp = computers.find(c => c.id === id && c.lab === lab);
                if (comp) {
                    comp.status = e.target.value;
                    saveComputers(computers);
                    renderComputersTable();
                    showToast(`${id} updated to ${comp.status}`);
                }
            }
        });

        tbody.addEventListener("click", function (e) {
            const btn = e.target.closest("[data-delete-comp]");
            if (!btn) return;
            const id = btn.dataset.deleteComp;
            const lab = btn.dataset.deleteLab;
            if (!confirm(`Delete ${id} from ${lab}?`)) return;
            const updated = getComputers().filter(c => !(c.id === id && c.lab === lab));
            saveComputers(updated);
            renderComputersTable();
            showToast(`${id} removed.`);
        });
    }

    renderComputersTable();
}

// --- 3. Manage Maintenance Reports ---
function renderAdminReports() {
    const tbody = document.getElementById("maintenanceReportTable");
    if (!tbody) return;

    const allReports = getMaintenanceReports();
    const setEl = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setEl("reportTotal", allReports.length);
    setEl("reportSubmitted", allReports.filter(r => r.status === "Submitted").length);
    setEl("reportInProgress", allReports.filter(r => r.status === "In Progress").length);
    setEl("reportResolved", allReports.filter(r => r.status === "Resolved").length);

    let reports = [...allReports];
    const search = (document.getElementById("reportSearch")?.value || "").trim().toLowerCase();
    const labFilter = document.getElementById("reportLabFilter")?.value || "All";
    const statusFilter = document.getElementById("reportStatusFilter")?.value || "All";

    if (search) reports = reports.filter(r => r.computer.toLowerCase().includes(search) || r.id.toLowerCase().includes(search));
    if (labFilter !== "All") reports = reports.filter(r => r.lab === labFilter);
    if (statusFilter !== "All") reports = reports.filter(r => r.status === statusFilter);

    if (reports.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="empty-state">No maintenance reports available.</td></tr>`;
        return;
    }

    tbody.innerHTML = reports.map(r => {
        let statusClass = "submitted";
        if (r.status === "In Progress") statusClass = "in-progress";
        if (r.status === "Resolved") statusClass = "resolved";
        const dateStr = r.createdAt ? formatDate(r.createdAt.split("T")[0]) : "-";

        return `
            <tr>
                <td><strong>${escapeHTML(r.id)}</strong></td>
                <td>${escapeHTML(r.lab)}</td>
                <td>${escapeHTML(r.computer)}</td>
                <td>${escapeHTML(r.faultType)}</td>
                <td>${escapeHTML(r.description)}</td>
                <td>${dateStr}</td>
                <td><span class="maintenance-status ${statusClass}">${escapeHTML(r.status)}</span></td>
                <td>
                    <select class="status-select" data-report-id="${escapeHTML(r.id)}">
                        <option value="Submitted" ${r.status === "Submitted" ? "selected" : ""}>Submitted</option>
                        <option value="In Progress" ${r.status === "In Progress" ? "selected" : ""}>In Progress</option>
                        <option value="Resolved" ${r.status === "Resolved" ? "selected" : ""}>Resolved</option>
                    </select>
                </td>
            </tr>
        `;
    }).join("");
}

function initAdminReports() {
    ["reportSearch", "reportLabFilter", "reportStatusFilter"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(id === "reportSearch" ? "input" : "change", renderAdminReports);
    });

    const tbody = document.getElementById("maintenanceReportTable");
    if (tbody) {
        tbody.addEventListener("change", function (e) {
            if (e.target.matches("[data-report-id]")) {
                const reportId = e.target.dataset.reportId;
                const reports = getMaintenanceReports();
                const report = reports.find(r => r.id === reportId);
                if (report) {
                    report.status = e.target.value;
                    saveMaintenanceReports(reports);
                    renderAdminReports();
                    showToast(`Report ${reportId} marked as ${report.status}`);
                }
            }
        });
    }

    renderAdminReports();
}

/* =========================================
   18. PAGE INITIALISATION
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
});
