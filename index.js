// Full QWERTY-Kedmanee mapping based on standard layouts
const EN_TH_KEYB_PAIRS = {
    // Row 1 (Numbers / Symbols)
    "`": "_", "~": "%",
    "1": "ๅ", "!": "+",
    "2": "/", "@": "๑",
    "3": "-", "#": "๒",
    "4": "ภ", "$": "๓",
    "5": "ถ", "%": "๔",
    "6": "\u0e38", "^": "\u0e39", // ุ and ู
    "7": "\u0e36", "&": "฿",     // ึ and ฿
    "8": "ค", "*": "๕",
    "9": "ต", "(": "๖",
    "0": "จ", ")": "๗",
    "-": "ข", "_": "๘",
    "=": "ช", "+": "๙",

    // Row 2 (Letters row 1)
    "q": "ๆ", "Q": "๐",
    "w": "ไ", "W": '"',
    "e": "\u0e33", "E": "ฎ",     // ำ and ฎ
    "r": "พ", "R": "ฑ",
    "t": "ะ", "T": "ธ",
    "y": "\u0e31", "Y": "\u0e4d", // ั and ํ (นิคหิต)
    "u": "\u0e35", "U": "\u0e4a", // ี and ๊ (ไม้ตรี)
    "i": "ร", "I": "ณ",
    "o": "น", "O": "ฯ",
    "p": "ย", "P": "ญ",
    "[": "บ", "{": "ฐ",
    "]": "ล", "}": ",",
    "\\": "ฃ", "|": "ฅ",

    // Row 3 (Letters row 2)
    "a": "ฟ", "A": "ฤ",
    "s": "ห", "S": "ฆ",
    "d": "ก", "D": "ฏ",
    "f": "ด", "F": "โ",
    "g": "เ", "G": "ฌ",
    "h": "\u0e49", "H": "\u0e47", // ้ and ็ (ไม้ไต่คู้)
    "j": "\u0e48", "J": "\u0e4b", // ่ and ๋ (ไม้จัตวา)
    "k": "า", "K": "ษ",
    "l": "ส", "L": "ศ",
    ";": "ว", ":": "ซ",
    "'": "ง", '"': ".",

    // Row 4 (Letters row 3)
    "z": "ผ", "Z": "(",
    "x": "ป", "X": ")",
    "c": "แ", "C": "ฉ",
    "v": "อ", "V": "ฮ",
    "b": "\u0e34", "B": "\u0e3a", // ิ and ฺ (พินทุ)
    "n": "\u0e37", "N": "\u0e4c", // ื and ์ (การันต์)
    "m": "ท", "M": "?",
    ",": "ม", "<": "ฒ",
    ".": "ใ", ">": "ฬ",
    "/": "ฝ", "?": "ฦ"
};

// Create the reverse mapping
const TH_EN_KEYB_PAIRS = {};
for (const [en, th] of Object.entries(EN_TH_KEYB_PAIRS)) {
    TH_EN_KEYB_PAIRS[th] = en;
}

// Additional manual edge cases for keyboard layout anomalies if any
TH_EN_KEYB_PAIRS[" "] = " ";
EN_TH_KEYB_PAIRS[" "] = " ";

// DOM elements
const inputText = document.getElementById("input-text");
const outputText = document.getElementById("output-text");
const charCount = document.getElementById("char-count");
const btnClear = document.getElementById("btn-clear");
const btnCopy = document.getElementById("btn-copy");
const detectedBadge = document.getElementById("detected-badge");
const conversionBadge = document.getElementById("conversion-direction-badge");
const toast = document.getElementById("toast");
const virtualKeyboard = document.getElementById("virtual-keyboard");

// Current conversion mode: 'auto', 'en-th', 'th-en'
let conversionMode = 'auto';

// Keyboard layout rows for visual rendering
const KEYBOARD_LAYOUT = [
    [
        { code: "Backquote", en: "`", enShift: "~", th: "_", thShift: "%" },
        { code: "Digit1", en: "1", enShift: "!", th: "ๅ", thShift: "+" },
        { code: "Digit2", en: "2", enShift: "@", th: "/", thShift: "๑" },
        { code: "Digit3", en: "3", enShift: "#", th: "-", thShift: "๒" },
        { code: "Digit4", en: "4", enShift: "$", th: "ภ", thShift: "๓" },
        { code: "Digit5", en: "5", enShift: "%", th: "ถ", thShift: "๔" },
        { code: "Digit6", en: "6", enShift: "^", th: "ุ", thShift: "ู" },
        { code: "Digit7", en: "7", enShift: "&", th: "ึ", thShift: "฿" },
        { code: "Digit8", en: "8", enShift: "*", th: "ค", thShift: "๕" },
        { code: "Digit9", en: "9", enShift: "(", th: "ต", thShift: "๖" },
        { code: "Digit0", en: "0", enShift: ")", th: "จ", thShift: "๗" },
        { code: "Minus", en: "-", enShift: "_", th: "ข", thShift: "๘" },
        { code: "Equal", en: "=", enShift: "+", th: "ช", thShift: "๙" },
        { code: "Backspace", type: "backspace", label: "Backspace" }
    ],
    [
        { code: "Tab", type: "tab", label: "Tab" },
        { code: "KeyQ", en: "q", enShift: "Q", th: "ๆ", thShift: "๐" },
        { code: "KeyW", en: "w", enShift: "W", th: "ไ", thShift: '"' },
        { code: "KeyE", en: "e", enShift: "E", th: "ำ", thShift: "ฎ" },
        { code: "KeyR", en: "r", enShift: "R", th: "พ", thShift: "ฑ" },
        { code: "KeyT", en: "t", enShift: "T", th: "ะ", thShift: "ธ" },
        { code: "KeyY", en: "y", enShift: "Y", th: "ั", thShift: "ํ" },
        { code: "KeyU", en: "u", enShift: "U", th: "ี", thShift: "๊" },
        { code: "KeyI", en: "i", enShift: "I", th: "ร", thShift: "ณ" },
        { code: "KeyO", en: "o", enShift: "O", th: "น", thShift: "ฯ" },
        { code: "KeyP", en: "p", enShift: "P", th: "ย", thShift: "ญ" },
        { code: "BracketLeft", en: "[", enShift: "{", th: "บ", thShift: "ฐ" },
        { code: "BracketRight", en: "]", enShift: "}", th: "ล", thShift: "," },
        { code: "Backslash", en: "\\", enShift: "|", th: "ฃ", thShift: "ฅ" }
    ],
    [
        { code: "CapsLock", type: "caps", label: "Caps Lock" },
        { code: "KeyA", en: "a", enShift: "A", th: "ฟ", thShift: "ฤ" },
        { code: "KeyS", en: "s", enShift: "S", th: "ห", thShift: "ฆ" },
        { code: "KeyD", en: "d", enShift: "D", th: "ก", thShift: "ฏ" },
        { code: "KeyF", en: "f", enShift: "F", th: "ด", thShift: "โ" },
        { code: "KeyG", en: "g", enShift: "G", th: "เ", thShift: "ฌ" },
        { code: "KeyH", en: "h", enShift: "H", th: "้", thShift: "็" },
        { code: "KeyJ", en: "j", enShift: "J", th: "่", thShift: "๋" },
        { code: "KeyK", en: "k", enShift: "K", th: "า", thShift: "ษ" },
        { code: "KeyL", en: "l", enShift: "L", th: "ส", thShift: "ศ" },
        { code: "Semicolon", en: ";", enShift: ":", th: "ว", thShift: "ซ" },
        { code: "Quote", en: "'", enShift: '"', th: "ง", thShift: "." },
        { code: "Enter", type: "enter", label: "Enter" }
    ],
    [
        { code: "ShiftLeft", type: "shift-l", label: "Shift" },
        { code: "KeyZ", en: "z", enShift: "Z", th: "ผ", thShift: "(" },
        { code: "KeyX", en: "x", enShift: "X", th: "ป", thShift: ")" },
        { code: "KeyC", en: "c", enShift: "C", th: "แ", thShift: "ฉ" },
        { code: "KeyV", en: "v", enShift: "V", th: "อ", thShift: "ฮ" },
        { code: "KeyB", en: "b", enShift: "B", th: "ิ", thShift: "ฺ" },
        { code: "KeyN", en: "n", enShift: "N", th: "ื", thShift: "์" },
        { code: "KeyM", en: "m", enShift: "M", th: "ท", thShift: "?" },
        { code: "Comma", en: ",", enShift: "<", th: "ม", thShift: "ฒ" },
        { code: "Period", en: ".", enShift: ">", th: "ใ", thShift: "ฬ" },
        { code: "Slash", en: "/", enShift: "?", th: "ฝ", thShift: "ฦ" },
        { code: "ShiftRight", type: "shift-r", label: "Shift" }
    ],
    [
        { code: "ControlLeft", type: "other", label: "Ctrl" },
        { code: "MetaLeft", type: "other", label: "Win" },
        { code: "AltLeft", type: "other", label: "Alt" },
        { code: "Space", type: "space", label: "Space" },
        { code: "AltRight", type: "other", label: "Alt" },
        { code: "ControlRight", type: "other", label: "Ctrl" }
    ]
];

// Initialize UI
function init() {
    renderKeyboard();
    setupEventListeners();
    processText();
}

// Render dynamic visual keyboard
function renderKeyboard() {
    virtualKeyboard.innerHTML = "";
    KEYBOARD_LAYOUT.forEach(row => {
        const rowEl = document.createElement("div");
        rowEl.className = "keyboard-row";

        row.forEach(key => {
            const keyEl = document.createElement("div");
            keyEl.className = "key";
            keyEl.dataset.code = key.code;

            if (key.type) {
                keyEl.classList.add(`key-wide-${key.type}`);
                keyEl.textContent = key.label;
            } else {
                // Show English character on bottom right, Thai character on top left
                const thSpan = document.createElement("span");
                thSpan.className = "key-char-th";
                thSpan.textContent = key.th;

                const enSpan = document.createElement("span");
                enSpan.className = "key-char-en";
                enSpan.textContent = key.en;

                keyEl.appendChild(thSpan);
                keyEl.appendChild(enSpan);
            }

            rowEl.appendChild(keyEl);
        });

        virtualKeyboard.appendChild(rowEl);
    });
}

// Setup events
function setupEventListeners() {
    // Live input parsing
    inputText.addEventListener("input", () => {
        processText();
    });

    // Highlight visual keyboard on physical keyboard typing
    window.addEventListener("keydown", (e) => {
        const keyEl = document.querySelector(`.key[data-code="${e.code}"]`);
        if (keyEl) {
            keyEl.classList.add("active");
        }
    });

    window.addEventListener("keyup", (e) => {
        const keyEl = document.querySelector(`.key[data-code="${e.code}"]`);
        if (keyEl) {
            keyEl.classList.remove("active");
        }
    });

    // Click keys on visual keyboard to input text
    virtualKeyboard.addEventListener("click", (e) => {
        const keyEl = e.target.closest(".key");
        if (!keyEl) return;

        const code = keyEl.dataset.code;
        const keyConfig = findKeyConfig(code);
        if (!keyConfig) return;

        // If it's a character key
        if (!keyConfig.type) {
            // Pick based on shift/caps status or current state
            // For simplicity, insert the normal English char to text area (which triggers convert)
            insertAtCursor(inputText, keyConfig.en);
            processText();
        } else if (keyConfig.type === "space") {
            insertAtCursor(inputText, " ");
            processText();
        } else if (keyConfig.type === "backspace") {
            const val = inputText.value;
            inputText.value = val.substring(0, val.length - 1);
            processText();
        }
    });

    // Mode switch buttons
    document.querySelectorAll(".mode-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
            e.target.closest(".mode-btn").classList.add("active");
            conversionMode = e.target.closest(".mode-btn").dataset.mode;
            processText();
        });
    });

    // Clear button
    btnClear.addEventListener("click", () => {
        inputText.value = "";
        outputText.value = "";
        charCount.textContent = "0 ตัวอักษร";
        inputText.focus();
        processText();
    });

    // Copy button
    btnCopy.addEventListener("click", () => {
        if (!outputText.value) return;
        navigator.clipboard.writeText(outputText.value).then(() => {
            showToast();
        });
    });
}

function findKeyConfig(code) {
    for (const row of KEYBOARD_LAYOUT) {
        const key = row.find(k => k.code === code);
        if (key) return key;
    }
    return null;
}

function insertAtCursor(myField, myValue) {
    if (document.selection) {
        myField.focus();
        const sel = document.selection.createRange();
        sel.text = myValue;
    } else if (myField.selectionStart || myField.selectionStart === 0) {
        const startPos = myField.selectionStart;
        const endPos = myField.selectionEnd;
        myField.value = myField.value.substring(0, startPos) + myValue + myField.value.substring(endPos, myField.value.length);
        myField.selectionStart = startPos + myValue.length;
        myField.selectionEnd = startPos + myValue.length;
    } else {
        myField.value += myValue;
    }
    myField.focus();
}

// Convert layouts
function processText() {
    const text = inputText.value;
    charCount.textContent = `${text.length} ตัวอักษร`;

    if (!text.trim()) {
        outputText.value = "";
        detectedBadge.textContent = "ตรวจจับ: ว่าง";
        detectedBadge.className = "badge";
        conversionBadge.textContent = "พร้อมแปลง";
        conversionBadge.className = "badge badge-accent";
        return;
    }

    let direction = 'en-th'; // default

    if (conversionMode === 'auto') {
        // Detect layout automatically
        // Heuristic: Count Thai letters vs English letters
        let thCount = 0;
        let enCount = 0;

        for (const char of text) {
            if (/[\u0E00-\u0E7F]/.test(char)) {
                thCount++;
            } else if (/[a-zA-Z]/.test(char)) {
                enCount++;
            }
        }

        if (thCount > 0) {
            // User typed Thai characters (likely forgot to switch to English)
            direction = 'th-en';
            detectedBadge.textContent = "ตรวจจับได้: ภาษาไทย";
            detectedBadge.className = "badge badge-thai";
        } else {
            // User typed only English characters (likely forgot to switch to Thai)
            direction = 'en-th';
            detectedBadge.textContent = "ตรวจจับได้: ภาษาอังกฤษ";
            detectedBadge.className = "badge badge-english";
        }
    } else {
        direction = conversionMode;
        detectedBadge.textContent = `โหมดกําหนดเอง: ${direction === 'en-th' ? 'EN → TH' : 'TH → EN'}`;
        detectedBadge.className = "badge";
    }

    // Convert text
    let result = "";
    const map = direction === 'en-th' ? EN_TH_KEYB_PAIRS : TH_EN_KEYB_PAIRS;

    for (const char of text) {
        result += map[char] || char;
    }

    outputText.value = result;
    conversionBadge.textContent = direction === 'en-th' ? "อังกฤษ → ไทย" : "ไทย → อังกฤษ";
    conversionBadge.className = direction === 'en-th' ? "badge badge-thai" : "badge badge-english";
}

function showToast() {
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Run init
document.addEventListener("DOMContentLoaded", init);
