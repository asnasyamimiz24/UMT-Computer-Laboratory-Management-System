document.addEventListener("DOMContentLoaded", function () {

    // MOBILE NAVIGATION
    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".main-nav");

    if (menuButton && navigation) {
        menuButton.addEventListener("click", function () {
            navigation.classList.toggle("open");

            const isOpen = navigation.classList.contains("open");
            menuButton.textContent = isOpen ? "×" : "☰";
            menuButton.setAttribute("aria-expanded", isOpen);
        });
    }

    // TOAST MESSAGE
    function showToast(message) {
        const toast = document.getElementById("toast");

        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(window.toastTimer);

        window.toastTimer = setTimeout(function () {
            toast.classList.remove("show");
        }, 3000);
    }

    // DEMO BUTTONS
    document.querySelectorAll("[data-toast]").forEach(function (button) {
        button.addEventListener("click", function () {
            showToast(button.dataset.toast);
        });
    });

    // SEARCH LABORATORIES
    const labSearch = document.getElementById("labSearch");

    if (labSearch) {
        labSearch.addEventListener("input", function () {
            const keyword = labSearch.value.toLowerCase();

            document.querySelectorAll(".lab-card").forEach(function (card) {
                const content = card.innerText.toLowerCase();

                card.style.display = content.includes(keyword) ? "" : "none";
            });
        });
    }

    // BOOKING ROLE
    const bookingRole = document.getElementById("bookingRole");
    const bookingType = document.getElementById("bookingType");

    if (bookingRole && bookingType) {
        bookingRole.addEventListener("change", function () {

            if (bookingRole.value === "Student") {
                bookingType.value = "Individual computer";
            }

            if (bookingRole.value === "Lecturer") {
                bookingType.value = "Laboratory";
            }

        });
    }

    // BOOKING FORM
    const bookingForm = document.getElementById("bookingForm");
    const bookingTable = document.getElementById("myBookings");

    function loadBookings() {
        if (!bookingTable) return;

        const bookings = JSON.parse(
            localStorage.getItem("umtDemoBookings") || "[]"
        );

        if (bookings.length === 0) {
            bookingTable.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-cell">
                        No booking requests yet.
                    </td>
                </tr>
            `;
            return;
        }

        bookingTable.innerHTML = bookings.map(function (booking) {
            return `
                <tr>
                    <td>${booking.id}</td>
                    <td>${booking.type}</td>
                    <td>${booking.lab}</td>
                    <td>${booking.date}</td>
                    <td>
                        <span class="status status-pending">Pending</span>
                    </td>
                </tr>
            `;
        }).join("");
    }

    if (bookingForm) {
        loadBookings();

        bookingForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const formData = new FormData(bookingForm);
            const data = Object.fromEntries(formData.entries());

            if (data.start >= data.end) {
                showToast("End time must be later than start time.");
                return;
            }

            if (
                data.role === "Student" &&
                data.type !== "Individual computer"
            ) {
                showToast("Students can request an individual computer.");
                return;
            }

            if (
                data.role === "Lecturer" &&
                data.type !== "Laboratory"
            ) {
                showToast("Lecturers can request a laboratory.");
                return;
            }

            const bookings = JSON.parse(
                localStorage.getItem("umtDemoBookings") || "[]"
            );

            bookings.unshift({
                id: "BK-" + Date.now().toString().slice(-6),
                type: data.type,
                lab: data.lab,
                date: data.date
            });

            localStorage.setItem(
                "umtDemoBookings",
                JSON.stringify(bookings)
            );

            bookingForm.reset();
            loadBookings();

            showToast("Your booking request has been recorded.");
        });
    }

    // MAINTENANCE FORM
    const maintenanceForm = document.getElementById("maintenanceForm");

    if (maintenanceForm) {
        maintenanceForm.addEventListener("submit", function (event) {
            event.preventDefault();

            maintenanceForm.reset();

            showToast("Maintenance report submitted successfully.");
        });
    }

    // CONTACT FORM
    document.querySelectorAll("[data-demo-form]").forEach(function (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();

            form.reset();

            showToast("Thank you. Your enquiry has been received.");
        });
    });

    // LOGIN FORM
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const role = document.getElementById("loginRole").value;

            if (role === "Staff") {
                window.location.href = "admin-dashboard.html";
            } else {
                showToast(
                    role + " preview: explore the public website pages."
                );
            }
        });
    }

    // ADMIN TABLE SEARCH
    const tableSearch = document.getElementById("tableSearch");
    const statusFilter = document.getElementById("statusFilter");

    function filterTable() {
        const keyword = tableSearch
            ? tableSearch.value.toLowerCase()
            : "";

        const status = statusFilter
            ? statusFilter.value.toLowerCase()
            : "";

        document.querySelectorAll("#recordsTable tbody tr").forEach(function (row) {
            const content = row.innerText.toLowerCase();

            const matchesKeyword = content.includes(keyword);
            const matchesStatus = status === "" || content.includes(status);

            row.style.display =
                matchesKeyword && matchesStatus ? "" : "none";
        });
    }

    if (tableSearch) {
        tableSearch.addEventListener("input", filterTable);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", filterTable);
    }

    // ADMIN REVIEW BUTTONS
    document.querySelectorAll("[data-approve-row]").forEach(function (button) {
        button.addEventListener("click", function () {
            showToast("Booking request opened for review.");
        });
    });

    // SET MINIMUM BOOKING DATE
    const dateInput = document.querySelector('input[type="date"]');

    if (dateInput) {
        const today = new Date().toISOString().split("T")[0];
        dateInput.min = today;
    }

});