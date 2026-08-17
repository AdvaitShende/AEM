// =======================
// OPEN LOGIN
// =======================

function openLogin() {

    document
        .getElementById("loginPopup")
        .classList.remove("hidden");

    document
        .getElementById("username")
        .focus();

}


// =======================
// PASSWORD SHOW / HIDE
// =======================

function togglePassword() {

    const password =
        document.getElementById("password");

    const button =
        document.getElementById("showPassword");


    if (password.type === "password") {

        password.type = "text";

        button.textContent = "HIDE";

    }

    else {

        password.type = "password";

        button.textContent = "SHOW";

    }

}


// =======================
// USER LOGIN
// =======================

function loginUser() {

    const username =
        document.getElementById("username").value.trim();

    const password =
        document.getElementById("password").value;

    const status =
        document.getElementById("loginStatus");


    // Make sure both fields are filled

    if (username === "" || password === "") {

        status.style.color = "#d00000";

        status.textContent =
            "Please enter your username and password.";

        return;

    }


    // Get saved users

    const users =
        JSON.parse(
            localStorage.getItem("aemUsers")
        ) || [];


    // Find username

    const user =
        users.find(
            user =>
                user.username.toLowerCase() ===
                username.toLowerCase()
        );


    // Username doesn't exist

    if (!user) {

        status.style.color = "#d00000";

        status.textContent =
            "Incorrect username or password.";

        return;

    }


    // Check password

    if (user.password !== password) {

        status.style.color = "#d00000";

        status.textContent =
            "Incorrect username or password.";

        return;

    }


    // Check active status

    if (!user.active) {

        status.style.color = "#d00000";

        status.textContent =
    "Incorrect username or password.";

        return;

    }


    // =======================
    // ACCESS GRANTED
    // =======================

    status.style.color = "#168000";

    status.textContent =
        "ACCESS GRANTED";


    // Disable the sign-in button

    document.getElementById("enterButton").disabled = true;


    // Wait briefly before terminal sequence

    setTimeout(() => {

        startTerminalOpening();

    }, 700);

}


// =======================
// OPENING TERMINAL
// =======================

function startTerminalOpening() {

    const loginBox =
        document.getElementById("loginBox");

    loginBox.innerHTML = `
        <h1>OPENING TERMINAL</h1>

        <p class="loginSubtitle">
            Please wait...
        </p>

        <div id="terminalLoadingBar">
            <div id="terminalLoadingFill"></div>
        </div>
    `;


    const fill =
        document.getElementById("terminalLoadingFill");


    let progress = 0;


    const loading =
        setInterval(() => {

            progress++;

            fill.style.width =
                progress + "px";


            if (progress >= 100) {

                clearInterval(loading);

                setTimeout(() => {

                    window.location.href =
                        "terminal.html";

                }, 500);

            }

        }, 100);

}

// =======================
// CLOSE LOGIN
// =======================

function closeLogin() {

    document
        .getElementById("loginPopup")
        .classList.add("hidden");

    document
        .getElementById("username")
        .value = "";

    document
        .getElementById("password")
        .value = "";

    document
        .getElementById("loginStatus")
        .textContent = "";

}

// =======================
// BACK TO 404 PAGE
// =======================

function goBackTo404() {

    window.location.href = "index.html";

}