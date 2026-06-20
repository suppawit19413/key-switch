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
const themeCheckbox = document.getElementById("theme-checkbox");

// Current conversion mode: 'auto', 'en-th', 'th-en'
let conversionMode = 'auto';

// Initialize UI
function init() {
    setupEventListeners();
    setupTheme();
    processText();
}

// Setup theme switcher
function setupTheme() {
    // Check if user prefers light mode
    const systemPrefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    if (systemPrefersLight) {
        themeCheckbox.checked = false;
        document.body.classList.add("light-theme");
    } else {
        themeCheckbox.checked = true;
        document.body.classList.remove("light-theme");
    }
}

// Setup events
function setupEventListeners() {
    // Theme toggle change
    themeCheckbox.addEventListener("change", () => {
        if (themeCheckbox.checked) {
            document.body.classList.remove("light-theme");
        } else {
            document.body.classList.add("light-theme");
        }
    });

    // Live input parsing
    inputText.addEventListener("input", () => {
        processText();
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
