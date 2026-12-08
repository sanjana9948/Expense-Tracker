
// Get HTML elements
const form = document.getElementById("transaction-form");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const list = document.getElementById("transaction-list");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expensesEl = document.getElementById("expenses");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Format amount as Indian currency
function formatMoney(value) {
    return "₹" + value.toFixed(2);
}

// Update dashboard
function updateDashboard() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(t => {
        if (t.type === "income") {
            income += t.amount;
        } else {
            expenses += t.amount;
        }
    });

    balanceEl.textContent = formatMoney(income - expenses);
    incomeEl.textContent = formatMoney(income);
    expensesEl.textContent = formatMoney(expenses);
}

// Display transactions
function displayTransactions() {
    list.innerHTML = "";

    if (transactions.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "No transactions yet!";
        list.appendChild(empty);
        return;
    }

    transactions.forEach(t => {
        const li = document.createElement("li");

        const info = document.createElement("span");
        info.textContent = `${t.description} (${t.category})`;

        const value = document.createElement("span");
        value.textContent =
            (t.type === "income" ? "+ " : "- ") +
            formatMoney(t.amount);

        value.style.color =
            t.type === "income" ? "green" : "red";

        const del = document.createElement("button");
        del.textContent = "Delete";
        del.style.marginLeft = "15px";
        del.style.padding = "7px";

        del.addEventListener("click", () => {
            transactions = transactions.filter(
                item => item.id !== t.id
            );
            saveData();
        });

        li.append(info, value, del);
        list.appendChild(li);
    });
}

// Save data in LocalStorage
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    updateDashboard();
    displayTransactions();
}

// Add transaction
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const desc = description.value.trim();
    const money = Number(amount.value);

    if (!desc || !Number.isFinite(money) || money <= 0) {
        alert("Enter a valid description and amount!");
        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        description: desc,
        amount: money,
        type: type.value,
        category: category.value
    };

    transactions.push(transaction);

    saveData();
    form.reset();
});

// Show saved data when page loads
updateDashboard();
displayTransactions();
