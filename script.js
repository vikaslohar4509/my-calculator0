
// =====================================
// MODERN CALCULATOR - COMPLETE SCRIPT
// =====================================

let display = document.getElementById("display");

// =====================================
// DISPLAY SIZE
// =====================================

function updateDisplaySize() {
    let length = display.innerText.length;

    if (length > 25) display.style.fontSize = "10px";
    else if (length > 20) display.style.fontSize = "12px";
    else if (length > 16) display.style.fontSize = "14px";
    else if (length > 12) display.style.fontSize = "18px";
    else if (length > 8) display.style.fontSize = "24px";
    else display.style.fontSize = "30px";
}

// =====================================
// UNDO SYSTEM
// =====================================

let previousDisplay = "0";

function savePreviousDisplay() {
    previousDisplay = display.innerText;
}

function undoCalculation() {
    let current = display.innerText;

    display.innerText = previousDisplay;
    previousDisplay = current;

    updateDisplaySize();
}

// =====================================
// NUMBER BUTTONS
// =====================================

function appendValue(value) {
    savePreviousDisplay();

    if (display.innerText === "Error") {
        display.innerText = "0";
    }

    if (display.innerText === "0") {
        display.innerText = "";
    }

    display.innerText += value;
    updateDisplaySize();
}

function clearDisplay() {
    savePreviousDisplay();

    display.innerText = "0";
    updateDisplaySize();
}

function deleteLast() {
    savePreviousDisplay();

    display.innerText = display.innerText.slice(0, -1);

    if (display.innerText === "") {
        display.innerText = "0";
    }

    updateDisplaySize();
}

// =====================================
// CALCULATE WITH PERCENTAGE
// =====================================

function calculate() {
    try {
        let originalExpression = display.innerText;
        let expression = originalExpression;

        if (!/^[0-9+\-*/%.() ]+$/.test(expression)) {
            throw new Error("Invalid");
        }

        expression = expression.replace(
            /(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)%/g,
            "($1+($1*$2/100))"
        );

        expression = expression.replace(
            /(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)%/g,
            "($1-($1*$2/100))"
        );

        expression = expression.replace(
            /(\d+(?:\.\d+)?)%/g,
            "($1/100)"
        );

        let result = Function(
            '"use strict"; return (' + expression + ')'
        )();

        if (!Number.isFinite(result)) {
            throw new Error("Invalid");
        }

        savePreviousDisplay();

        let history = JSON.parse(
            localStorage.getItem("calculatorHistory") || "[]"
        );

        history.unshift({
            expression: originalExpression,
            result: result
        });

        history = history.slice(0, 50);

        localStorage.setItem(
            "calculatorHistory",
            JSON.stringify(history)
        );

        display.innerText = String(Number(result.toFixed(10)));

        updateDisplaySize();
        loadHistory();

    } catch {
        savePreviousDisplay();
        display.innerText = "Error";
        updateDisplaySize();
    }
}

// =====================================
// HISTORY
// =====================================

function loadHistory() {
    let historyList = document.getElementById("historyList");

    if (!historyList) return;

    let history = JSON.parse(
        localStorage.getItem("calculatorHistory") || "[]"
    );

    historyList.innerHTML = "";

    history.forEach(item => {
        let li = document.createElement("li");

        li.textContent = item.expression + " = " + item.result;

        li.addEventListener("click", function () {
            savePreviousDisplay();
            display.innerText = String(item.result);
            updateDisplaySize();
        });

        historyList.appendChild(li);
    });
}

function clearHistory() {
    localStorage.removeItem("calculatorHistory");
    loadHistory();
}

function toggleHistory() {
    document.getElementById("historyPanel").classList.toggle("open");
}

// =====================================
// DARK / LIGHT MODE
// =====================================

function toggleTheme() {
    document.body.classList.toggle("light");

    let themeBtn = document.getElementById("themeBtn");

    themeBtn.innerText =
        document.body.classList.contains("light")
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}

// =====================================
// SCIENTIFIC CALCULATOR
// =====================================

function toggleScientific() {
    document.getElementById("scientificPanel").classList.toggle("open");
}

function scientific(type) {
    let value = Number(display.innerText);
    let result;

    switch (type) {
        case "sin":
            result = Math.sin(value * Math.PI / 180);
            break;

        case "cos":
            result = Math.cos(value * Math.PI / 180);
            break;

        case "tan":
            result = Math.tan(value * Math.PI / 180);
            break;

        case "sqrt":
            result = Math.sqrt(value);
            break;

        case "square":
            result = value * value;
            break;

        case "pi":
            result = Math.PI;
            break;

        case "log":
            result = Math.log10(value);
            break;

        case "factorial":
            if (value < 0 || !Number.isInteger(value) || value > 170) {
                savePreviousDisplay();
                display.innerText = "Error";
                updateDisplaySize();
                return;
            }

            result = 1;

            for (let i = 1; i <= value; i++) {
                result *= i;
            }
            break;

        default:
            return;
    }

    savePreviousDisplay();

    display.innerText = Number.isFinite(result)
        ? String(Number(result.toFixed(10)))
        : "Error";

    updateDisplaySize();
}

// =====================================
// MEMORY - AUTO SAVE
// =====================================

let calculatorMemory = Number(
    localStorage.getItem("calculatorMemory") || 0
);

function saveMemory() {
    localStorage.setItem("calculatorMemory", String(calculatorMemory));
}

function memoryAdd() {
    let value = Number(display.innerText);
    if (!Number.isFinite(value)) return;

    calculatorMemory += value;
    saveMemory();
}

function memorySubtract() {
    let value = Number(display.innerText);
    if (!Number.isFinite(value)) return;

    calculatorMemory -= value;
    saveMemory();
}

function memoryRecall() {
    savePreviousDisplay();
    display.innerText = String(calculatorMemory);
    updateDisplaySize();
}

function memoryClear() {
    calculatorMemory = 0;
    saveMemory();
}

// =====================================
// COPY RESULT
// =====================================

async function copyResult() {
    let value = display.innerText.trim();

    if (value === "Error") return;

    try {
        await navigator.clipboard.writeText(value);
        alert("Result Copied!");
    } catch (error) {
        alert("Copy failed!");
    }
}

// =====================================
// PASTE VALUE
// =====================================

async function pasteValue() {
    try {
        let value = await navigator.clipboard.readText();
        value = value.trim();

        if (!/^[0-9+\-*/%.() ]+$/.test(value)) {
            alert("Invalid clipboard content!");
            return;
        }

        let expression = value;

        expression = expression.replace(
            /(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)%/g,
            "($1+($1*$2/100))"
        );

        expression = expression.replace(
            /(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)%/g,
            "($1-($1*$2/100))"
        );

        expression = expression.replace(
            /(\d+(?:\.\d+)?)%/g,
            "($1/100)"
        );

        let result = Function(
            '"use strict"; return (' + expression + ')'
        )();

        if (!Number.isFinite(result)) {
            alert("Invalid calculation!");
            return;
        }

        savePreviousDisplay();

        display.innerText = String(Number(result.toFixed(10)));
        updateDisplaySize();

    } catch (error) {
        alert("Paste failed!");
    }
}

// =====================================
// CLICK SOUND
// =====================================

let audioContext;

function playClickSound() {
    try {
        audioContext = audioContext || new (
            window.AudioContext || window.webkitAudioContext
        )();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        let oscillator = audioContext.createOscillator();
        let gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.frequency.value = 850;
        gain.gain.value = 0.5;

        oscillator.start();

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.15
        );

        oscillator.stop(audioContext.currentTime + 0.15);

    } catch (error) {
        console.log("Sound unavailable");
    }
}

// =====================================
// KEYBOARD SUPPORT
// =====================================

document.addEventListener("keydown", function(event) {
    let key = event.key;

    if (/^[0-9+\-*/%.()]$/.test(key)) {
        appendValue(key);
    }
    else if (key === "Enter") {
        event.preventDefault();
        calculate();
    }
    else if (key === "Backspace") {
        deleteLast();
    }
    else if (key === "Escape") {
        clearDisplay();
    }
});

// =====================================
// STARTUP
// =====================================

document.querySelectorAll(".calculator button").forEach(button => {
    button.addEventListener("click", playClickSound);
});

loadHistory();
updateDisplaySize();
