const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const listEl = document.getElementById("list");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Add Transaction
function addTransaction() {
  const title = document.getElementById("title").value;
  const amount = document.getElementById("amount").value;
  const type = document.getElementById("type").value;

  if (title === "" || amount === "") {
    alert("Please enter all fields");
    return;
  }

  const transaction = {
    id: Date.now(),
    title,
    amount: Number(amount),
    type
  };

  transactions.push(transaction);
  saveAndRender();
}

// Delete
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveAndRender();
}

// Save + Render
function saveAndRender() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTransactions();
  calculateBalance();
}

// Render
function renderTransactions() {
  listEl.innerHTML = "";
  transactions.forEach(t => {
    const li = document.createElement("li");
    li.classList.add(t.type);   // 👈 add income / expense class

    li.innerHTML = `
      ${t.title} - ₹${t.amount}
      <button onclick="deleteTransaction(${t.id})">X</button>
    `;
    listEl.appendChild(li);
  });
}


// Balance Logic
function calculateBalance() {
  let income = 0, expense = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  incomeEl.innerText = income;
  expenseEl.innerText = expense;
  balanceEl.innerText = income - expense;
}

// Initial Load
function saveAndRender() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTransactions();
  calculateBalance();
  updateCharts();   // ✅ call charts here
}


let pieChart, compareChart;

function updateCharts() {
  const categoryMap = {};
  const incomeMonth = {};
  const expenseMonth = {};

  transactions.forEach(t => {
    const month = new Date(t.id).toLocaleString('default', { month: 'short' });

    if (t.type === "expense") {
      categoryMap[t.title] = (categoryMap[t.title] || 0) + t.amount;
      expenseMonth[month] = (expenseMonth[month] || 0) + t.amount;
    } else {
      incomeMonth[month] = (incomeMonth[month] || 0) + t.amount;
    }
  });

  /* PIE CHART */
  if (pieChart) pieChart.destroy();
  pieChart = new Chart(document.getElementById("pieChart"), {
    type: "pie",
    data: {
      labels: Object.keys(categoryMap),
      datasets: [{
        data: Object.values(categoryMap)
      }]
    }
  });

  /* STACKED BAR COMPARISON */
  const months = [...new Set([...Object.keys(incomeMonth), ...Object.keys(expenseMonth)])];

  if (compareChart) compareChart.destroy();
  compareChart = new Chart(document.getElementById("compareChart"), {
    type: "bar",
    data: {
      labels: months,
      datasets: [
        {
          label: "Income",
          data: months.map(m => incomeMonth[m] || 0),
          stack: 'stack1'
        },
        {
          label: "Expense",
          data: months.map(m => expenseMonth[m] || 0),
          stack: 'stack1'
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } },
      scales: { x: { stacked: true }, y: { stacked: true } }
    }
  });
}

saveAndRender();