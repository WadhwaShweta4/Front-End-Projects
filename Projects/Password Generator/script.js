// ---------- THEME ----------
const themeToggle = document.getElementById("themeToggle");
const modeLabel = document.getElementById("modeLabel");
const savedTheme = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", savedTheme);
themeToggle.checked = savedTheme === "dark";
modeLabel.textContent = savedTheme === "dark" ? "Dark" : "Light";

themeToggle.addEventListener("change", () => {
  const mode = themeToggle.checked ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", mode);
  localStorage.setItem("theme", mode);
  modeLabel.textContent = mode === "dark" ? "Dark" : "Light";
  showToast(`Theme: ${mode}`, "info");
});

// ---------- TOAST ----------
const toastEl = document.getElementById("toast");
function showToast(msg, type = "ok") {
  const colors = {
    ok: "var(--ok)",
    warn: "var(--warn)",
    bad: "var(--bad)",
    info: "var(--primary)"
  };
  toastEl.textContent = msg;
  toastEl.style.borderLeft = `6px solid ${colors[type] || colors.ok}`;
  toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2500);
}

// ---------- RANDOM CHAR HELPERS ----------
function getRandomLower() { return String.fromCharCode(97 + Math.floor(Math.random() * 26)); }
function getRandomUpper() { return String.fromCharCode(65 + Math.floor(Math.random() * 26)); }
function getRandomNumber() { return String.fromCharCode(48 + Math.floor(Math.random() * 10)); }
function getRandomSymbol(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

// pool with/without similar characters
const SIMILAR = /[O0Il1]/g;

// ---------- ELEMENTS ----------
const resultInput = document.getElementById("PasswordResult");
const lengthEl = document.getElementById("Passwordlength");
const upEl = document.getElementById("uppercase");
const lowEl = document.getElementById("lowercase");
const numEl = document.getElementById("numbers");
const symEl = document.getElementById("symbols");
const excludeSimilarEl = document.getElementById("excludeSimilar");
const customSymbolsEl = document.getElementById("customSymbols");

document.getElementById("generateBtn").addEventListener("click", onGenerate);
document.getElementById("clipboardBtn").addEventListener("click", copyPassword);
document.getElementById("historyBtn").addEventListener("click", () => location.href = "passwords.html");
document.getElementById("resetBtn").addEventListener("click", resetForm);

// Enter key focuses generate
document.addEventListener("keydown", e => {
  if (e.key === "Enter") document.getElementById("generateBtn").click();
});

// Toggle eye (password ↔ text)
const toggleEyeBtn = document.getElementById("toggleEye");
toggleEyeBtn.addEventListener("click", () => {
  const isPassword = resultInput.type === "password";
  resultInput.type = isPassword ? "text" : "password";
  toggleEyeBtn.innerHTML = isPassword ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
  toggleEyeBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
});

// ---------- GENERATE ----------
function onGenerate() {
  const length = clamp(parseInt(lengthEl.value || "12", 10), 4, 32);

  const pools = [];
  if (lowEl.checked) pools.push("lower");
  if (upEl.checked) pools.push("upper");
  if (numEl.checked) pools.push("number");
  if (symEl.checked) pools.push("symbol");

  if (pools.length === 0) {
    showToast("Select at least one character type", "warn");
    return;
  }

  // symbol pool
  let symbolPool = customSymbolsEl.value.trim() || "!@#$%^&*(){}[]<>/,.?-_=+~";
  if (excludeSimilarEl.checked) symbolPool = symbolPool.replace(SIMILAR, "");

  const generators = {
    lower: getRandomLower,
    upper: getRandomUpper,
    number: getRandomNumber,
    symbol: () => getRandomSymbol(symbolPool)
  };

  // ensure at least one of each selected type
  let pwdChars = [];
  pools.forEach(type => pwdChars.push(generators[type]()));

  // fill rest
  for (let i = pwdChars.length; i < length; i++) {
    const type = pools[Math.floor(Math.random() * pools.length)];
    pwdChars.push(generators[type]());
  }

  // shuffle (Fisher–Yates)
  for (let i = pwdChars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pwdChars[i], pwdChars[j]] = [pwdChars[j], pwdChars[i]];
  }

  let password = pwdChars.join("");

  // remove similar chars if requested (and re-fill length)
  if (excludeSimilarEl.checked) {
    password = password.replace(SIMILAR, "");
    while (password.length < length) {
      const type = pools[Math.floor(Math.random() * pools.length)];
      const ch = generators[type]();
      if (!SIMILAR.test(ch)) password += ch;
    }
  }

  resultInput.value = password;
  updateStrength(password);
  saveHistory(password);
  resultInput.type = "password"; // reset to masked after generation
  toggleEyeBtn.innerHTML = '<i class="fa-solid fa-eye"></i>';
  showToast("Generated a new password", "info");
}

function clamp(n, min, max) { return Math.min(Math.max(n, min), max); }

// ---------- STRENGTH ----------
const strengthFill = document.getElementById("strengthFill");
const strengthText = document.getElementById("strengthText");

function updateStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[a-z]/.test(pwd)) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  // map to 0-100
  const pct = Math.min(100, score * (100/6));
  strengthFill.style.width = pct + "%";

  let label = "Weak";
  let color = "var(--bad)";
  if (pct >= 50 && pct < 80) { label = "Medium"; color = "var(--warn)"; }
  if (pct >= 80) { label = "Strong"; color = "var(--ok)"; }
  strengthFill.style.background = color;
  strengthText.textContent = `Strength: ${label}`;
}

// ---------- COPY ----------
async function copyPassword(e) {
  e.preventDefault();
  const val = resultInput.value;
  if (!val) return showToast("Nothing to copy", "warn");

  try {
    await navigator.clipboard.writeText(val);
    showToast("Password copied", "ok");
  } catch {
    showToast("Clipboard not available", "bad");
  }
}

// ---------- HISTORY ----------
function saveHistory(p) {
  const key = "passwordHistory";
  const arr = JSON.parse(localStorage.getItem(key) || "[]");
  if (p) {
    if (arr[0] !== p) arr.unshift(p);
    localStorage.setItem(key, JSON.stringify(arr.slice(0, 50)));
  }
}

// ---------- RESET ----------
function resetForm() {
  lengthEl.value = 12;
  upEl.checked = true;
  lowEl.checked = true;
  numEl.checked = true;
  symEl.checked = true;
  excludeSimilarEl.checked = false;
  customSymbolsEl.value = "";
  resultInput.value = "";
  updateStrength("");
  strengthFill.style.width = "0%";
  strengthText.textContent = "Strength: —";
  showToast("Reset done", "info");
}
