
// Get HTML elements
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const transactionList = document.getElementById("transaction-list");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expensesElement = document.getElementById("expenses");

const monthFilter = document.getElementById("month-filter");
const monthlyIncome = document.getElementById("monthly-income");
const monthlyExpenses = document.getElementById("monthly-expenses");
const monthlyBalance = document.getElementById("monthly-balance");

// Get today's date in local time
function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getCurrentMonth() {
    return getToday().slice(0, 7);
}

// Set default date and month
dateInput.value = getToday();
monthFilter.value = getCurrentMonth();

// Load saved transactions
let transactions = [];

try {
    const savedData = JSON.parse(
        localStorage.getItem("transactions") || "[]"
    );

    if (Array.isArray(savedData)) {
        transactions = savedData.map((item, index) => ({
            ...item,
            id: item.id ?? `${Date.now()}-${index}`,
            amount: Number(item.amount),
            date: item.date || getToday()
        }));
    }
} catch (error) {
    console.error("Unable to load saved transactions:", error);
}

// Format currency
function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);
}

// Save transactions
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    updateDashboard();
    displayTransactions();
    updateCharts();
}

// Update dashboard cards
function updateDashboard() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }
    });

    balanceElement.textContent = formatMoney(income - expenses);
    incomeElement.textContent = formatMoney(income);
    expensesElement.textContent = formatMoney(expenses);
}

// Display transaction history
function displayTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "No transactions yet!";
        transactionList.appendChild(empty);
        return;
    }

    const sortedTransactions = [...transactions].sort(
        (a, b) => b.date.localeCompare(a.date)
    );

    sortedTransactions.forEach(transaction => {
        const li = document.createElement("li");

        const info = document.createElement("div");
        info.className = "transaction-info";

        const name = document.createElement("strong");
        name.textContent = transaction.description;

        const details = document.createElement("small");
        details.textContent =
            `${transaction.category} • ${transaction.date}`;

        info.appendChild(name);
        info.appendChild(details);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const amount = document.createElement("span");
        amount.className = "transaction-amount";

        if (transaction.type === "income") {
            amount.classList.add("income-text");
            amount.textContent = `+ ${formatMoney(transaction.amount)}`;
        } else {
            amount.classList.add("expense-text");
            amount.textContent = `- ${formatMoney(transaction.amount)}`;
        }

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            transactions = transactions.filter(
                item => item.id !== transaction.id
            );

            saveData();
        });

        actions.appendChild(amount);
        actions.appendChild(deleteButton);

        li.appendChild(info);
        li.appendChild(actions);

        transactionList.appendChild(li);
    });
}

// Get transactions for selected month
function getMonthlyTransactions() {
    const selectedMonth = monthFilter.value || getCurrentMonth();

    return transactions.filter(transaction =>
        transaction.date.startsWith(selectedMonth)
    );
}

// Update monthly summary
function updateMonthlySummary(data) {
    let income = 0;
    let expenses = 0;

    data.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }
    });

    monthlyIncome.textContent = formatMoney(income);
    monthlyExpenses.textContent = formatMoney(expenses);
    monthlyBalance.textContent = formatMoney(income - expenses);
}

// Chart variables
let monthlyChart = null;
let categoryChart = null;

// Create and update charts
function updateCharts() {
    const data = getMonthlyTransactions();

    let income = 0;
    let expenses = 0;

    const categories = {};

    data.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;

            categories[transaction.category] =
                (categories[transaction.category] || 0) +
                transaction.amount;
        }
    });

    updateMonthlySummary(data);

    // Check whether Chart.js has loaded
    if (typeof Chart === "undefined") {
        console.error("Chart.js did not load. Check your internet connection.");
        return;
    }

    // Remove previous charts
    if (monthlyChart) {
        monthlyChart.destroy();
    }

    if (categoryChart) {
        categoryChart.destroy();
    }

    // Income vs Expenses bar chart
    monthlyChart = new Chart(
        document.getElementById("monthlyChart"),
        {
            type: "bar",
            data: {
                labels: ["Income", "Expenses"],
                datasets: [{
                    label: "Amount",
                    data: [income, expenses],
                    backgroundColor: ["#22b99b", "#e77a85"],
                    borderRadius: 8,
                    maxBarThickness: 90
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );

    // Expense category doughnut chart
    const categoryNames = Object.keys(categories);
    const categoryAmounts = Object.values(categories);

    categoryChart = new Chart(
        document.getElementById("categoryChart"),
        {
            type: "doughnut",
            data: {
                labels: categoryNames.length
                    ? categoryNames
                    : ["No expenses"],
                datasets: [{
                    data: categoryNames.length
                        ? categoryAmounts
                        : [1],
                    backgroundColor: [
                        "#6554c0",
                        "#22b99b",
                        "#e77a85",
                        "#f2b84b",
                        "#4d91d8",
                        "#9b72cf",
                        "#65b6c7"
                    ],
                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );
}

// Add a new transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const date = dateInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: `${Date.now()}-${Math.random()}`,
        description: description,
        amount: amount,
        date: date,
        type: typeInput.value,
        category: categoryInput.value
    };

    transactions.push(transaction);

    saveData();

    form.reset();

    dateInput.value = getToday();
});

// Update analytics when month changes
monthFilter.addEventListener("change", function() {
    if (!monthFilter.value) {
        monthFilter.value = getCurrentMonth();
    }

    updateCharts();
});

// Initial display
saveData();
