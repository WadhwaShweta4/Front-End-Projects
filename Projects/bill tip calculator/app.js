resetTip();

document.getElementById("tip").addEventListener("change", function () {
    if (this.value === "custom") {
        document.getElementById("customTip").style.display = "block";
    } else {
        document.getElementById("customTip").style.display = "none";
    }
});

function calculateTip() {
    resetResult();

    let billAmount = parseFloat(document.getElementById("amount").value);
    let numberOfPeople = parseInt(document.getElementById("people").value);

    if (isNaN(billAmount) || billAmount <= 0) {
        alert(" Please enter a valid positive bill amount greater than 0.");
        return;
    }
    if (isNaN(numberOfPeople) || numberOfPeople <= 0) {
        alert("Number of people must be at least 1.");
        return;
    }

    let tipSelection = document.getElementById("tip").value;
    let tipPercentage;

    if (tipSelection === "custom") {
        tipPercentage = parseFloat(document.getElementById("customTip").value);
        if (isNaN(tipPercentage) || tipPercentage <= 0) {
            alert(" Please enter a valid custom tip percentage greater than 0.");
            return;
        }
    } else {
        tipPercentage = parseFloat(tipSelection);
    }

    let tipAmount = (billAmount * tipPercentage) / 100;
    let totalAmount = billAmount + tipAmount;
    let amountPerPerson = totalAmount / numberOfPeople;

    document.getElementById("result").innerHTML = `
        <h3> Calculation Summary</h3>
        <p>Bill Amount: ₹${billAmount.toFixed(2)}</p>
        <p>Tip Percentage: ${tipPercentage}%</p>
        <p>Tip Amount: ₹${tipAmount.toFixed(2)}</p>
        <p><strong>Total Amount: ₹${totalAmount.toFixed(2)}</strong></p>
        <p>Number of People: ${numberOfPeople}</p>
        <p><strong>Each Person Pays: ₹${amountPerPerson.toFixed(2)}</strong></p>
    `;
}

function resetResult() {
    document.getElementById("result").innerHTML = "";
}

function resetTip() {
    document.getElementById("amount").value = "";
    document.getElementById("people").value = "1";
    document.getElementById("tip").value = "5";
    document.getElementById("customTip").value = "";
    document.getElementById("customTip").style.display = "none";
    document.getElementById("result").innerHTML = "";
}

/* ------------------ Dark/Light Mode Toggle ------------------ */
const toggleBtn = document.getElementById("modeToggle");
const body = document.body;
const icon = toggleBtn.querySelector("i");

// Load saved mode
if (localStorage.getItem("theme") === "dark") {
    body.classList.add("dark-mode");
    toggleBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
}

// Toggle event
toggleBtn.addEventListener("click", () => {
    body.classList.toggle("dark-mode");

    if (body.classList.contains("dark-mode")) {
        toggleBtn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
        localStorage.setItem("theme", "dark");
    } else {
        toggleBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
        localStorage.setItem("theme", "light");
    }
});
