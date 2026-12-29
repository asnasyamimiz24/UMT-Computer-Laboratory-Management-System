/* Login & Register page */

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
