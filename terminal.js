// AEM = Ariskon Enigma Machine

// =======================
// PAGE INITIALIZATION
// =======================

document.addEventListener("DOMContentLoaded", () => {

    const boxes = document.querySelectorAll(".cipherBox");

    // =======================
    // CIPHER BOX NAVIGATION
    // =======================

    boxes.forEach((box, index) => {

        // Move forward after typing
        box.addEventListener("input", () => {
            if (box.value.length === 1 && index < boxes.length - 1) {
                boxes[index + 1].focus();
            }
        });

        // Move backward on Backspace
        box.addEventListener("keydown", (event) => {
            if (
                event.key === "Backspace" &&
                box.value === "" &&
                index > 0
            ) {
                boxes[index - 1].focus();
            }
        });

    });


    // =======================
    // VERSION / ADMIN ACCESS
    // =======================

    const adminButton = document.getElementById("adminButton");

    adminButton.addEventListener("dblclick", () => {
        openVersionHistory();
    });


    const secretVersionLogo =
        document.getElementById("secretVersionLogo");

    secretVersionLogo.addEventListener("dblclick", () => {
        openAdminLogin();
    });


    // =======================
    // PASTE PIN
    // =======================

    boxes[0].addEventListener("paste", (event) => {

        event.preventDefault();

        const pasted =
            event.clipboardData.getData("text").trim();

        // Check for Ariskon PIN format: abcdef-g.h
        const match =
            pasted.match(/^([1-6]{6})-(\d{1,2})\.(\d{1,2})$/);

        if (match) {

            const cipherOrder = match[1];
            const caesarShift = match[2];
            const keyboardShift = match[3];

            // Fill cipher boxes
            for (let i = 0; i < boxes.length; i++) {
                boxes[i].value = cipherOrder[i];
            }

            // Fill shift boxes
            document.getElementById("caesarShift").value =
                caesarShift;

            document.getElementById("keyboardShift").value =
                keyboardShift;

            // Focus Caesar shift
            document.getElementById("caesarShift").focus();

            return;
        }

        // If not an Ariskon PIN,
        // treat it as a cipher sequence

        const digits = pasted.replace(/\D/g, "");

        for (let i = 0; i < boxes.length; i++) {
            boxes[i].value = digits[i] || "";
        }

        const next =
            Math.min(digits.length, boxes.length - 1);

        boxes[next].focus();

    });

});


// =======================
// VERSION / ADMIN ACCESS
// =======================

function openVersionHistory() {

    document
        .getElementById("versionHistory")
        .classList.remove("hidden");

}

function closeVersionHistory() {

    document
        .getElementById("versionHistory")
        .classList.add("hidden");

}


// =======================
// VALIDATE KEY
// =======================

function validateKey() {

    const boxes =
        document.querySelectorAll(".cipherBox");

    let valid = true;

    // Reset cipher boxes
    boxes.forEach(box => {
        box.classList.remove("invalid");
    });

    // Reset shift boxes
    document
        .getElementById("caesarShift")
        .classList.remove("invalid");

    document
        .getElementById("keyboardShift")
        .classList.remove("invalid");


    // Check cipher values
    for (const box of boxes) {

        const value = box.value;

        if (
            !["1", "2", "3", "4", "5", "6"]
                .includes(value)
        ) {

            box.classList.add("invalid");

            valid = false;

        }

    }


    // Check duplicates
    for (let i = 0; i < boxes.length; i++) {

        for (let j = i + 1; j < boxes.length; j++) {

            if (
                boxes[i].value === boxes[j].value &&
                boxes[i].value !== ""
            ) {

                boxes[i].classList.add("invalid");
                boxes[j].classList.add("invalid");

                valid = false;

            }

        }

    }


    // Invalid cipher order
    if (!valid) {

        document.getElementById("status").innerHTML =
            "STATUS: INVALID KEY";

        document
            .getElementById("status")
            .classList.add("invalid");

        return false;

    }


    // =======================
    // SHIFT VALIDATION
    // =======================

    let shift =
        document.getElementById("caesarShift").value;

    let keyboardShift =
        document.getElementById("keyboardShift").value;


    const shiftBoxes = [
        document.getElementById("caesarShift"),
        document.getElementById("keyboardShift")
    ];

    let shiftInvalid = false;


    if (
        shift === "" ||
        isNaN(shift) ||
        shift < 0 ||
        shift > 25
    ) {

        shiftBoxes[0].classList.add("invalid");

        shiftInvalid = true;

    }


    if (
        keyboardShift === "" ||
        isNaN(keyboardShift) ||
        keyboardShift < 0 ||
        keyboardShift > 25
    ) {

        shiftBoxes[1].classList.add("invalid");

        shiftInvalid = true;

    }


    if (shiftInvalid) {

        document.getElementById("status").innerHTML =
            "STATUS: INVALID SHIFT";

        document
            .getElementById("status")
            .classList.add("invalid");

        return false;

    }


    document.getElementById("status").innerHTML =
        "STATUS: READY";

    document
        .getElementById("status")
        .classList.remove("invalid");

    return true;

}


// =======================
// RUN AEM
// =======================

function runAEM() {

    if (!validateKey()) {
        return;
    }

    const mode =
        document.getElementById("mode").value;

    const message =
        document.getElementById("message").value;

    const status =
        document.getElementById("status");


    // Determine computation cycles
    let cycles;

    if (message.length <= 25) {

        cycles = 1;

    } else if (message.length <= 100) {

        cycles = 2;

    } else if (message.length <= 1000) {

        cycles = 3;

    } else {

        cycles = 5;

    }


    const totalTime =
        cycles * 3 * 1000;


    let dots = 1;

    status.classList.remove("invalid");

    status.textContent =
        "STATUS: COMPUTING.";


    const animation =
        setInterval(() => {

            dots++;

            if (dots > 3) {
                dots = 1;
            }

            status.textContent =
                "STATUS: COMPUTING" +
                ".".repeat(dots);

        }, 1000);


    setTimeout(() => {

        clearInterval(animation);

        if (mode === "encode") {

            encode();

        } else {

            decode();

        }

        status.textContent =
            "STATUS: COMPLETE";

    }, totalTime);

}


// =======================
// ALPHABETS
// =======================

const keyboardAlphabet =
    "QWERTYUIOPASDFGHJKLZXCVBNM";

const normalAlphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const affineA = 5;

const affineB = 8;

const keyword = "CONUTS";


// =======================
// ENCODE / DECODE
// =======================

function encode() {

    let message =
        document.getElementById("message").value;

    message =
        processMessage(message, "encode");

    document.getElementById("output").textContent =
        message;

}


function decode() {

    let message =
        document.getElementById("message").value;

    message =
        processMessage(message, "decode");

    document.getElementById("output").textContent =
        message;

}


// =======================
// CIPHER PROCESSING
// =======================

function processMessage(message, mode) {

    let order =
        getCipherOrder();


    if (mode === "encode") {

        for (let cipher of order) {

            message =
                cipherEncode(cipher, message);

        }

    } else {

        for (
            let i = order.length - 1;
            i >= 0;
            i--
        ) {

            message =
                cipherDecode(order[i], message);

        }

    }

    return message;

}


// =======================
// GET CIPHER ORDER
// =======================

function getCipherOrder() {

    const boxes =
        document.querySelectorAll(".cipherBox");

    let order = [];

    boxes.forEach(box => {

        order.push(Number(box.value));

    });

    return order;

}


// =======================
// CIPHER ENCODE
// =======================

function cipherEncode(cipher, message) {

    switch (cipher) {

        case 1:
            return caesarEncode(message);

        case 2:
            return affineEncode(message);

        case 3:
            return atbashEncodeDecode(message);

        case 4:
            return keywordEncode(message);

        case 5:
            return keyboardEncode(message);

        case 6:
            return pairSwapEncode(message);

        default:
            return message;

    }

}


// =======================
// CIPHER DECODE
// =======================

function cipherDecode(cipher, message) {

    switch (cipher) {

        case 1:
            return caesarDecode(message);

        case 2:
            return affineDecode(message);

        case 3:
            return atbashEncodeDecode(message);

        case 4:
            return keywordDecode(message);

        case 5:
            return keyboardDecode(message);

        case 6:
            return pairSwapDecode(message);

        default:
            return message;

    }

}


// =======================
// CAESAR
// =======================

function caesarEncode(message) {

    let shift =
        Number(
            document.getElementById("caesarShift").value
        );

    let result = "";

    for (let char of message) {

        if (char.match(/[A-Z]/)) {

            result += String.fromCharCode(
                (
                    (
                        char.charCodeAt(0) -
                        65 +
                        shift
                    ) % 26
                ) + 65
            );

        }

        else if (char.match(/[a-z]/)) {

            result += String.fromCharCode(
                (
                    (
                        char.charCodeAt(0) -
                        97 +
                        shift
                    ) % 26
                ) + 97
            );

        }

        else {

            result += char;

        }

    }

    return result;

}


function caesarDecode(message) {

    let shift =
        Number(
            document.getElementById("caesarShift").value
        );

    let result = "";

    for (let char of message) {

        if (char.match(/[A-Z]/)) {

            result += String.fromCharCode(
                (
                    (
                        char.charCodeAt(0) -
                        65 -
                        shift +
                        26
                    ) % 26
                ) + 65
            );

        }

        else if (char.match(/[a-z]/)) {

            result += String.fromCharCode(
                (
                    (
                        char.charCodeAt(0) -
                        97 -
                        shift +
                        26
                    ) % 26
                ) + 97
            );

        }

        else {

            result += char;

        }

    }

    return result;

}


// =======================
// KEYBOARD SHIFT
// =======================

function keyboardEncode(message) {

    let shift =
        Number(
            document.getElementById("keyboardShift").value
        );

    let result = "";

    for (let char of message) {

        let upper =
            char.toUpperCase();

        let index =
            keyboardAlphabet.indexOf(upper);

        if (index === -1) {

            result += char;

            continue;

        }

        let newIndex =
            (index + shift) %
            keyboardAlphabet.length;

        let newChar =
            keyboardAlphabet[newIndex];

        if (char === char.toLowerCase()) {

            newChar =
                newChar.toLowerCase();

        }

        result += newChar;

    }

    return result;

}


function keyboardDecode(message) {

    let shift =
        Number(
            document.getElementById("keyboardShift").value
        );

    let result = "";

    for (let char of message) {

        let upper =
            char.toUpperCase();

        let index =
            keyboardAlphabet.indexOf(upper);

        if (index === -1) {

            result += char;

            continue;

        }

        let newIndex =
            (
                index -
                shift +
                keyboardAlphabet.length
            ) %
            keyboardAlphabet.length;

        let newChar =
            keyboardAlphabet[newIndex];

        if (char === char.toLowerCase()) {

            newChar =
                newChar.toLowerCase();

        }

        result += newChar;

    }

    return result;

}


// =======================
// AFFINE
// =======================

function affineEncode(message) {

    let result = "";

    for (let char of message) {

        if (char.match(/[A-Z]/)) {

            let x =
                char.charCodeAt(0) - 65;

            let encrypted =
                (affineA * x + affineB) % 26;

            result +=
                String.fromCharCode(
                    encrypted + 65
                );

        }

        else if (char.match(/[a-z]/)) {

            let x =
                char.charCodeAt(0) - 97;

            let encrypted =
                (affineA * x + affineB) % 26;

            result +=
                String.fromCharCode(
                    encrypted + 97
                );

        }

        else {

            result += char;

        }

    }

    return result;

}


function affineDecode(message) {

    let result = "";

    const inverseA = 21;

    for (let char of message) {

        if (char.match(/[A-Z]/)) {

            let x =
                char.charCodeAt(0) - 65;

            let decrypted =
                (
                    inverseA *
                    (x - affineB + 26)
                ) % 26;

            result +=
                String.fromCharCode(
                    decrypted + 65
                );

        }

        else if (char.match(/[a-z]/)) {

            let x =
                char.charCodeAt(0) - 97;

            let decrypted =
                (
                    inverseA *
                    (x - affineB + 26)
                ) % 26;

            result +=
                String.fromCharCode(
                    decrypted + 97
                );

        }

        else {

            result += char;

        }

    }

    return result;

}


// =======================
// ATBASH
// =======================

function atbashEncodeDecode(message) {

    let result = "";

    for (let char of message) {

        if (char.match(/[A-Z]/)) {

            result +=
                String.fromCharCode(
                    90 -
                    (char.charCodeAt(0) - 65)
                );

        }

        else if (char.match(/[a-z]/)) {

            result +=
                String.fromCharCode(
                    122 -
                    (char.charCodeAt(0) - 97)
                );

        }

        else {

            result += char;

        }

    }

    return result;

}


// =======================
// KEYWORD SUBSTITUTION
// =======================

function createKeywordAlphabet() {

    let keywordAlphabet = "";

    for (let char of keyword) {

        if (
            normalAlphabet.includes(char) &&
            !keywordAlphabet.includes(char)
        ) {

            keywordAlphabet += char;

        }

    }


    for (let char of normalAlphabet) {

        if (!keywordAlphabet.includes(char)) {

            keywordAlphabet += char;

        }

    }

    return keywordAlphabet;

}


function keywordEncode(message) {

    const keywordAlphabet =
        createKeywordAlphabet();

    let result = "";

    for (let char of message) {

        if (char.match(/[A-Z]/)) {

            let index =
                normalAlphabet.indexOf(char);

            result +=
                keywordAlphabet[index];

        }

        else if (char.match(/[a-z]/)) {

            let index =
                normalAlphabet.indexOf(
                    char.toUpperCase()
                );

            result +=
                keywordAlphabet[index].toLowerCase();

        }

        else {

            result += char;

        }

    }

    return result;

}


function keywordDecode(message) {

    const keywordAlphabet =
        createKeywordAlphabet();

    let result = "";

    for (let char of message) {

        if (char.match(/[A-Z]/)) {

            let index =
                keywordAlphabet.indexOf(char);

            result +=
                normalAlphabet[index];

        }

        else if (char.match(/[a-z]/)) {

            let index =
                keywordAlphabet.indexOf(
                    char.toUpperCase()
                );

            result +=
                normalAlphabet[index].toLowerCase();

        }

        else {

            result += char;

        }

    }

    return result;

}


// =======================
// PAIR SWAP
// =======================

function alphabetPairSwap(message) {

    let result = "";

    for (let char of message) {

        if (char.match(/[A-Z]/)) {

            let index =
                normalAlphabet.indexOf(char);

            let newIndex =
                index % 2 === 0
                    ? index + 1
                    : index - 1;

            result +=
                normalAlphabet[newIndex];

        }

        else if (char.match(/[a-z]/)) {

            let index =
                normalAlphabet.indexOf(
                    char.toUpperCase()
                );

            let newIndex =
                index % 2 === 0
                    ? index + 1
                    : index - 1;

            result +=
                normalAlphabet[newIndex].toLowerCase();

        }

        else {

            result += char;

        }

    }

    return result;

}


function characterPairSwap(message) {

    let result = "";

    for (let i = 0; i < message.length; i += 2) {

        if (i + 1 < message.length) {

            result += message[i + 1];
            result += message[i];

        }

        else {

            result += message[i];

        }

    }

    return result;

}


function pairSwapEncode(message) {

    message =
        alphabetPairSwap(message);

    message =
        characterPairSwap(message);

    return message;

}


function pairSwapDecode(message) {

    message =
        characterPairSwap(message);

    message =
        alphabetPairSwap(message);

    return message;

}


// =======================
// ADMIN ACCESS
// =======================

const adminPassword =
    "Wutdispwdbruh?";


function closeAdminLogin() {

    document
        .getElementById("adminLogin")
        .classList.add("hidden");

    document
        .getElementById("adminPassword")
        .value = "";

    document
        .getElementById("adminStatus")
        .textContent = "";

}


function togglePassword() {

    const password =
        document.getElementById("adminPassword");

    const button =
        document.getElementById("showPassword");


    if (password.type === "password") {

        password.type = "text";

        button.textContent = "◉";

    }

    else {

        password.type = "password";

        button.textContent = "⊙";

    }

}


function loginAdmin() {

    const password =
        document.getElementById("adminPassword").value;

    const status =
        document.getElementById("adminStatus");


    if (password === adminPassword) {

        status.style.color = "lime";

        status.textContent =
            "ACCESS GRANTED";


        setTimeout(() => {

            closeAdminLogin();

            openAdminPanel();

        }, 700);

    }

    else {

        status.style.color = "red";

        status.textContent =
            "ACCESS DENIED";

        document
            .getElementById("adminPassword")
            .value = "";

    }

}


// =======================
// RANDOM PIN
// =======================

function generateRandomPin() {

    let pin;

    let blockedPins =
        getBlockedPins();


    do {

        const numbers =
            ["1", "2", "3", "4", "5", "6"];


        // Shuffle cipher order
        for (
            let i = numbers.length - 1;
            i > 0;
            i--
        ) {

            const j =
                Math.floor(
                    Math.random() * (i + 1)
                );

            [
                numbers[i],
                numbers[j]
            ] =
            [
                numbers[j],
                numbers[i]
            ];

        }


        const caesarShift =
            Math.floor(Math.random() * 26);

        const keyboardShift =
            Math.floor(Math.random() * 26);


        pin =
            numbers.join("") +
            "-" +
            caesarShift +
            "." +
            keyboardShift;


    } while (blockedPins.includes(pin));


    // Fill cipher boxes
    const boxes =
        document.querySelectorAll(".cipherBox");

    const cipherOrder =
        pin.substring(0, 6);


    for (let i = 0; i < boxes.length; i++) {

        boxes[i].value =
            cipherOrder[i];

    }


    // Fill shifts
    const parts =
        pin.substring(7).split(".");


    document
        .getElementById("caesarShift")
        .value = parts[0];

    document
        .getElementById("keyboardShift")
        .value = parts[1];


    document
        .getElementById("status")
        .textContent = "STATUS: READY";

    document
        .getElementById("status")
        .classList.remove("invalid");

}


// =======================
// COPY PIN
// =======================

function copyPin() {

    const boxes =
        document.querySelectorAll(".cipherBox");

    let cipherOrder = "";


    boxes.forEach(box => {

        cipherOrder += box.value;

    });


    const caesarShift =
        document.getElementById("caesarShift").value;

    const keyboardShift =
        document.getElementById("keyboardShift").value;


    const pin =
        cipherOrder +
        "-" +
        caesarShift +
        "." +
        keyboardShift;


    navigator.clipboard.writeText(pin);


    document.getElementById("status").textContent =
        "STATUS: PIN COPIED";

}


// =======================
// ADMIN PANEL
// =======================

function openAdminPanel() {

    document
        .getElementById("adminPanel")
        .classList.remove("hidden");

}


function closeAdminPanel() {

    document
        .getElementById("adminPanel")
        .classList.add("hidden");

}

// =======================
// USERS
// =======================

let editingUsername = null;


// Get users
function getUsers() {

    return JSON.parse(
        localStorage.getItem("aemUsers")
    ) || [];

}


// Save users
function saveUsers(users) {

    localStorage.setItem(
        "aemUsers",
        JSON.stringify(users)
    );

}


// =======================
// OPEN USERS PANEL
// =======================

function openUsers() {

    document
        .getElementById("adminPanel")
        .classList.add("hidden");

    document
        .getElementById("usersPanel")
        .classList.remove("hidden");

    displayUsers();

}


// =======================
// CLOSE USERS PANEL
// =======================

function closeUsers() {

    document
        .getElementById("usersPanel")
        .classList.add("hidden");

    document
        .getElementById("adminPanel")
        .classList.remove("hidden");

}


// =======================
// GET NEXT USER NUMBER
// =======================

function getNextUserNumber() {

    const users = getUsers();

    if (users.length === 0) {

        return 1;

    }


    let highestNumber = 0;


    users.forEach(user => {

        const number =
            parseInt(
                user.username.substring(1)
            );


        if (
            !isNaN(number) &&
            number > highestNumber
        ) {

            highestNumber = number;

        }

    });


    return highestNumber + 1;

}


// =======================
// OPEN ADD USER
// =======================

function openAddUser() {

    editingUsername = null;


    document
        .getElementById("userFormTitle")
        .textContent = "ADD USER";


    const nextNumber =
        getNextUserNumber();


    document
        .getElementById("newUsername")
        .textContent =
        "USERNAME: u" + nextNumber;


    document
        .getElementById("newUserRealName")
        .value = "";


    document
        .getElementById("newUserPassword")
        .value = "";


    document
        .getElementById("newUserPassword")
        .type = "password";


    document
        .getElementById("showUserPassword")
        .textContent = "SHOW";


    document
        .getElementById("saveUserButton")
        .textContent = "SAVE USER";


    document
        .getElementById("userAddStatus")
        .textContent = "";


    document
        .getElementById("usersPanel")
        .classList.add("hidden");


    document
        .getElementById("addUserPanel")
        .classList.remove("hidden");


    document
        .getElementById("newUserRealName")
        .focus();

}


// =======================
// CLOSE ADD / EDIT USER
// =======================

function closeAddUser() {

    editingUsername = null;


    document
        .getElementById("addUserPanel")
        .classList.add("hidden");


    document
        .getElementById("usersPanel")
        .classList.remove("hidden");

}


// =======================
// SHOW / HIDE PASSWORD
// =======================

function toggleUserPassword() {

    const password =
        document.getElementById("newUserPassword");

    const button =
        document.getElementById("showUserPassword");


    if (
        password.type === "password"
    ) {

        password.type = "text";

        button.textContent = "HIDE";

    }

    else {

        password.type = "password";

        button.textContent = "SHOW";

    }

}


// =======================
// SAVE USER
// =======================

function saveUser() {

    const realName =
        document
            .getElementById("newUserRealName")
            .value
            .trim();


    const password =
        document
            .getElementById("newUserPassword")
            .value;


    const status =
        document.getElementById(
            "userAddStatus"
        );


    // Check fields

    if (
        realName === "" ||
        password === ""
    ) {

        status.style.color = "red";

        status.textContent =
            "ALL FIELDS REQUIRED";

        return;

    }


    const users = getUsers();


    // =======================
    // EDIT EXISTING USER
    // =======================

    if (editingUsername !== null) {

        const user =
            users.find(
                user =>
                    user.username ===
                    editingUsername
            );


        if (!user) {

            return;

        }


        user.realName = realName;

        user.password = password;


        saveUsers(users);


        status.style.color = "lime";

        status.textContent =
            "USER UPDATED";


        setTimeout(() => {

            closeAddUser();

            displayUsers();

        }, 700);


        return;

    }


    // =======================
    // CREATE NEW USER
    // =======================

    const username =
        "u" + getNextUserNumber();


    const newUser = {

        username: username,

        realName: realName,

        password: password,

        active: true

    };


    users.push(newUser);


    saveUsers(users);


    status.style.color = "lime";

    status.textContent =
        "USER CREATED";


    setTimeout(() => {

        closeAddUser();

        displayUsers();

    }, 700);

}


// =======================
// DISPLAY USERS
// =======================

function displayUsers() {

    const list =
        document.getElementById(
            "userList"
        );


    const users = getUsers();


    list.innerHTML = "";


    if (users.length === 0) {

        list.innerHTML =
            '<div class="noUsers">NO USERS</div>';

        return;

    }


    users.forEach(user => {


        // =======================
        // ROW
        // =======================

        const row =
            document.createElement("div");


        row.className =
            "userRow";


        // =======================
        // EDIT BUTTON
        // =======================

        const edit =
            document.createElement("button");


        edit.className =
            "editUserButton";


        edit.textContent = "✎";


        edit.onclick = () => {

            editUser(user.username);

        };


        // =======================
        // REAL NAME
        // =======================

        const realName =
            document.createElement("div");


        realName.textContent =
            user.realName;


        // =======================
        // USERNAME
        // =======================

        const username =
            document.createElement("div");


        username.textContent =
            user.username;


        // =======================
        // PASSWORD
        // =======================

        const password =
            document.createElement("div");


        password.className =
            "userPassword";


        password.textContent =
            user.password;


        // =======================
        // STATUS SWITCH
        // =======================

        const statusContainer =
            document.createElement("label");


        statusContainer.className =
            "userSwitch";


        const checkbox =
            document.createElement("input");


        checkbox.type =
            "checkbox";


        checkbox.checked =
            user.active;


        checkbox.onchange = () => {

            toggleUserStatus(
                user.username
            );

        };


        const slider =
            document.createElement("span");


        slider.className =
            "userSlider";


        statusContainer.appendChild(
            checkbox
        );


        statusContainer.appendChild(
            slider
        );


        // =======================
        // BUILD ROW
        // =======================

        row.appendChild(edit);

        row.appendChild(realName);

        row.appendChild(username);

        row.appendChild(password);

        row.appendChild(statusContainer);


        list.appendChild(row);

    });

}


// =======================
// TOGGLE USER STATUS
// =======================

function toggleUserStatus(username) {

    const users = getUsers();


    const user =
        users.find(
            user =>
                user.username === username
        );


    if (!user) {

        return;

    }


    user.active =
        !user.active;


    saveUsers(users);


    displayUsers();

}


// =======================
// EDIT USER
// =======================

function editUser(username) {

    const users = getUsers();


    const user =
        users.find(
            user =>
                user.username === username
        );


    if (!user) {

        return;

    }


    // Remember which user we're editing

    editingUsername =
        username;


    // Change title

    document
        .getElementById("userFormTitle")
        .textContent = "EDIT USER";


    // Show username

    document
        .getElementById("newUsername")
        .textContent =
        "USERNAME: " + user.username;


    // Fill existing information

    document
        .getElementById("newUserRealName")
        .value =
        user.realName;


    document
        .getElementById("newUserPassword")
        .value =
        user.password;


    // Reset password visibility

    document
        .getElementById("newUserPassword")
        .type =
        "password";


    document
        .getElementById("showUserPassword")
        .textContent =
        "SHOW";


    // Change save button

    document
        .getElementById("saveUserButton")
        .textContent =
        "SAVE CHANGES";


    document
        .getElementById("userAddStatus")
        .textContent = "";


    // Switch panels

    document
        .getElementById("usersPanel")
        .classList.add("hidden");


    document
        .getElementById("addUserPanel")
        .classList.remove("hidden");


    // Focus name

    document
        .getElementById("newUserRealName")
        .focus();

}

// =======================
// AV PINS
// =======================

function getBlockedPins() {

    return JSON.parse(
        localStorage.getItem("aemBlockedPins")
    ) || [];

}


function saveBlockedPins(pins) {

    localStorage.setItem(
        "aemBlockedPins",
        JSON.stringify(pins)
    );

}


function openAvPins() {

    document
        .getElementById("adminPanel")
        .classList.add("hidden");

    document
        .getElementById("avPinsPanel")
        .classList.remove("hidden");

    displayBlockedPins();

}


function closeAvPins() {

    document
        .getElementById("avPinsPanel")
        .classList.add("hidden");

    document
        .getElementById("adminPanel")
        .classList.remove("hidden");

}


function displayBlockedPins() {

    const list =
        document.getElementById("blockedPinsList");

    const pins =
        getBlockedPins();


    list.innerHTML = "";


    if (pins.length === 0) {

        list.textContent =
            "NO BLOCKED PINS";

        return;

    }


    pins.forEach(pin => {

        const row =
            document.createElement("div");

        row.className =
            "blockedPin";


        const pinText =
            document.createElement("span");

        pinText.textContent =
            pin;


        const removeButton =
            document.createElement("button");

        removeButton.textContent =
            "UNBLOCK";


        removeButton.onclick = () => {

            unblockPin(pin);

        };


        row.appendChild(pinText);

        row.appendChild(removeButton);

        list.appendChild(row);

    });

}


function blockPin(pin) {

    const pins =
        getBlockedPins();


    if (!pins.includes(pin)) {

        pins.push(pin);

        saveBlockedPins(pins);

    }


    displayBlockedPins();

}


function unblockPin(pin) {

    let pins =
        getBlockedPins();


    pins =
        pins.filter(
            existingPin =>
                existingPin !== pin
        );


    saveBlockedPins(pins);

    displayBlockedPins();

}


function blockTypedPin() {

    const input =
        document.getElementById("pinToBlock");

    const pin =
        input.value.trim();


    // Check PIN format
    const match =
        pin.match(
            /^([1-6]{6})-(\d{1,2})\.(\d{1,2})$/
        );


    if (!match) {

        input.classList.add("invalid");

        return;

    }


    const cipherOrder =
        match[1];

    const caesarShift =
        Number(match[2]);

    const keyboardShift =
        Number(match[3]);


    // Check duplicates
    const digits =
        cipherOrder.split("");


    if (new Set(digits).size !== 6) {

        input.classList.add("invalid");

        return;

    }


    // Check shift ranges
    if (
        caesarShift < 0 ||
        caesarShift > 25 ||
        keyboardShift < 0 ||
        keyboardShift > 25
    ) {

        input.classList.add("invalid");

        return;

    }


    input.classList.remove("invalid");


    blockPin(pin);


    input.value = "";


    displayBlockedPins();

}


// =======================
// OPEN ADMIN LOGIN
// =======================

function openAdminLogin() {

    document
        .getElementById("versionHistory")
        .classList.add("hidden");

    document
        .getElementById("adminLogin")
        .classList.remove("hidden");

    document
        .getElementById("adminPassword")
        .focus();

}