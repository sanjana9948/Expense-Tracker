
// Get HTML elements
const form = document.getElementById("transaction-form");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");
const list = document.getElementById("transaction-list");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expensesEl = document.getElementById("expenses");

const monthFilter = document.getElementById("month-filter");
const monthlyIncome = document.getElementById("monthly-income");
const monthlyExpenses = document.getElementById("monthly-expenses");
const monthlyBalance = document.getElementById("monthly-balance");

// Load existing transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Add dates to old transactions
transactions = transactions.map(t => ({
    ...t,
    id: t.id ?? Date.now() + Math.random(),
    date: t.date || new Date().toISOString().slice(0, 10)
}));

// Set default date and month
date.value = new Date().toISOString().slice(0, 10);
monthFilter.value = date.value.slice(0, 7);

// Chart variables
let monthlyChart = null;
let categoryChart = null;

// Format currency
function formatMoney(value) {
    return "₹" + value.toFixed(2);
}

// Get transactions for selected month
function getMonthlyTransactions() {
    return transactions.filter(t =>
        t.date.startsWith(monthFilter.value)
    );
}

// Update main dashboard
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

// Display transaction history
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
        info.textContent =
            `${t.description} (${t.category}) - ${t.date}`;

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

// Update monthly summary
function updateMonthlySummary(data) {
    let income = 0;
    let expenses = 0;

    data.forEach(t => {
        if (t.type === "income") {
            income += t.amount;
        } else {
            expenses += t.amount;
        }
    });

    monthlyIncome.textContent = formatMoney(income);
    monthlyExpenses.textContent = formatMoney(expenses);
    monthlyBalance.textContent = formatMoney(income - expenses);
}

// Create or update charts
function updateCharts() {
    const data = getMonthlyTransactions();

    let income = 0;
    let expenses = 0;
    const categories = {};

    data.forEach(t => {
        if (t.type === "income") {
            income += t.amount;
        } else {
            expenses += t.amount;

            categories[t.category] =
                (categories[t.category] || 0) + t.amount;
        }
    });

    // Income vs Expenses Chart
    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(
        document.getElementById("monthlyChart"),
        {
            type: "bar",
            data: {
                labels: ["Income", "Expenses"],
                datasets: [{
                    label: "Amount",
                    data: [income, expenses],
                    backgroundColor: ["#22c55e", "#ef4444"]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );

    // Expense Category Doughnut Chart
    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(
        document.getElementById("categoryChart"),
        {
            type: "doughnut",
            data: {
                labels: Object.keys(categories),
                datasets: [{
                    data: Object.values(categories),
                    backgroundColor: [
                        "#6366f1",
                        "#f59e0b",
                        "#10b981",
                        "#ec4899",
                        "#8b5cf6",
                        "#06b6d4"
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );

    updateMonthlySummary(data);
}

// Save all data and refresh dashboard
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    updateDashboard();
    displayTransactions();
    updateCharts();
}

// Add new transaction
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const desc = description.value.trim();
    const money = Number(amount.value);

    if (
        !desc ||
        !Number.isFinite(money) ||
        money <= 0 ||
        !date.value
    ) {
        alert("Please enter valid transaction details!");
        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        description: desc,
        amount: money,
        type: type.value,
        category: category.value,
        date: date.value
    };

    transactions.push(transaction);

    saveData();
    form.reset();

    date.value = new Date().toISOString().slice(0, 10);
});

// Update charts when month changes
monthFilter.addEventListener("change", updateCharts);

// Save migrated old transactions
saveData();
