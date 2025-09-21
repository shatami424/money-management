document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const totalMoneyInput = document.getElementById('totalMoney');
    const saveMoneyBtn = document.getElementById('saveMoney');
    const currentMoneyDisplay = document.getElementById('currentMoney');
    const debtorNameInput = document.getElementById('debtorName');
    const debtAmountInput = document.getElementById('debtAmount');
    const addDebtBtn = document.getElementById('addDebt');
    const debtsList = document.getElementById('debts');
    const expenseDescInput = document.getElementById('expenseDesc');
    const expenseAmountInput = document.getElementById('expenseAmount');
    const addExpenseBtn = document.getElementById('addExpense');
    const expensesList = document.getElementById('expenses');
    const availableMoneyInput = document.getElementById('availableMoney');
    
    // Load all data when page loads
    loadData();
    
    // Event Listeners
    saveMoneyBtn.addEventListener('click', saveTotalMoney);
    addDebtBtn.addEventListener('click', addDebt);
    addExpenseBtn.addEventListener('click', addExpense);
    
    // Functions
    async function loadData() {
        try {
            document.body.classList.add('loading');
            
            // Load total money (this remains static)
            const moneyRes = await fetch('/api/money');
            if (!moneyRes.ok) throw new Error(`HTTP error! status: ${moneyRes.status}`);
            const moneyData = await moneyRes.json();
            
            const currentAmount = moneyData?.totalAmount || 0;
            totalMoneyInput.value = currentAmount;
            currentMoneyDisplay.textContent = `Current: $${currentAmount.toFixed(2)}`;
            
            // Load expenses first since we need them for available money calculation
            const expensesRes = await fetch('/api/expenses');
            if (expensesRes.ok) {
                const expensesData = await expensesRes.json();
                renderExpenses(expensesData);
                // Update available money after loading expenses
                updateAvailableMoney(currentAmount);
            }
            
            // Load debts
            const debtsRes = await fetch('/api/debts');
            if (debtsRes.ok) {
                const debtsData = await debtsRes.json();
                renderDebts(debtsData);
            }
            
        } catch (err) {
            console.error('Error loading data:', err);
            showMessage('Error loading data', 'error');
            totalMoneyInput.value = 0;
            currentMoneyDisplay.textContent = 'Current: $0.00';
            updateAvailableMoney(0);
            debtsList.innerHTML = '<li>Error loading debts</li>';
            expensesList.innerHTML = '<li>Error loading expenses</li>';
        } finally {
            document.body.classList.remove('loading');
        }
    }
    
    async function saveTotalMoney() {
        const amount = parseFloat(totalMoneyInput.value);
        if (isNaN(amount)) {
            showMessage('Please enter a valid number', 'error');
            return;
        }
        
        try {
            saveMoneyBtn.classList.add('loading');
            
            const res = await fetch('/api/money', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ totalAmount: amount })
            });
            
            const data = await res.json();
            currentMoneyDisplay.textContent = `Current: $${data.totalAmount.toFixed(2)}`;
            updateAvailableMoney(data.totalAmount);
            showMessage('Total money saved successfully', 'success');
        } catch (err) {
            console.error('Error saving money:', err);
            showMessage('Error saving money', 'error');
        } finally {
            saveMoneyBtn.classList.remove('loading');
        }
    }
    
    async function addDebt() {
        const name = debtorNameInput.value.trim();
        const amount = parseFloat(debtAmountInput.value);
        
        if (!name || isNaN(amount)) {
            showMessage('Please enter both name and a valid amount', 'error');
            return;
        }
        
        try {
            addDebtBtn.classList.add('loading');
            
            const res = await fetch('/api/debts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, amount })
            });
            
            const newDebt = await res.json();
            debtorNameInput.value = '';
            debtAmountInput.value = '';
            showMessage('Debt added successfully', 'success');
            loadData(); // Refresh the list
        } catch (err) {
            console.error('Error adding debt:', err);
            showMessage('Error adding debt', 'error');
        } finally {
            addDebtBtn.classList.remove('loading');
        }
    }
    
    async function addExpense() {
        const description = expenseDescInput.value.trim();
        const amount = parseFloat(expenseAmountInput.value);
        
        if (!description || isNaN(amount)) {
            showMessage('Please enter both description and a valid amount', 'error');
            return;
        }
        
        try {
            addExpenseBtn.classList.add('loading');
            
            const res = await fetch('/api/expenses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ description, amount })
            });
            
            const newExpense = await res.json();
            expenseDescInput.value = '';
            expenseAmountInput.value = '';
            showMessage('Expense added successfully', 'success');
            
            // Refresh expenses list and update available money
            const expensesRes = await fetch('/api/expenses');
            if (expensesRes.ok) {
                const expensesData = await expensesRes.json();
                renderExpenses(expensesData);
                updateAvailableMoney(parseFloat(totalMoneyInput.value));
            }
        } catch (err) {
            console.error('Error adding expense:', err);
            showMessage('Error adding expense', 'error');
        } finally {
            addExpenseBtn.classList.remove('loading');
        }
    }
    
    function renderDebts(debts) {
        debtsList.innerHTML = '';
        if (debts.length === 0) {
            debtsList.innerHTML = '<li>No debts recorded</li>';
            return;
        }
        
        debts.forEach(debt => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="debt-item">
                    <span>${debt.name}</span>
                    <span>$${debt.amount.toFixed(2)}</span>
                    <button class="delete-btn" data-id="${debt._id}">Delete</button>
                </div>
            `;
            debtsList.appendChild(li);
        });

        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const debtId = e.target.getAttribute('data-id');
                try {
                    e.target.classList.add('loading');
                    await fetch(`/api/debts/${debtId}`, {
                        method: 'DELETE'
                    });
                    showMessage('Debt deleted successfully', 'success');
                    loadData(); // Refresh the list
                } catch (err) {
                    console.error('Error deleting debt:', err);
                    showMessage('Error deleting debt', 'error');
                } finally {
                    e.target.classList.remove('loading');
                }
            });
        });
    }
    
    function renderExpenses(expenses) {
        expensesList.innerHTML = '';
        if (expenses.length === 0) {
            expensesList.innerHTML = '<li>No expenses recorded</li>';
            updateAvailableMoney(parseFloat(totalMoneyInput.value));
            return;
        }
        
        expenses.forEach(expense => {
            const li = document.createElement('li');
            const date = new Date(expense.date).toLocaleDateString();
            li.innerHTML = `
                <div class="expense-item">
                    <span>${expense.description} (${date})</span>
                    <span>$${expense.amount.toFixed(2)}</span>
                    <button class="delete-btn" data-id="${expense._id}">Delete</button>
                </div>
            `;
            expensesList.appendChild(li);
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const expenseId = e.target.getAttribute('data-id');
                try {
                    e.target.classList.add('loading');
                    await fetch(`/api/expenses/${expenseId}`, {
                        method: 'DELETE'
                    });
                    showMessage('Expense deleted successfully', 'success');
                    
                    // Refresh expenses list and update available money
                    const expensesRes = await fetch('/api/expenses');
                    if (expensesRes.ok) {
                        const expensesData = await expensesRes.json();
                        renderExpenses(expensesData);
                        updateAvailableMoney(parseFloat(totalMoneyInput.value));
                    }
                } catch (err) {
                    console.error('Error deleting expense:', err);
                    showMessage('Error deleting expense', 'error');
                } finally {
                    e.target.classList.remove('loading');
                }
            });
        });
        
        // Update available money after rendering
        updateAvailableMoney(parseFloat(totalMoneyInput.value));
    }
    
    function updateAvailableMoney(total) {
        // Calculate sum of all expenses
        const expenseElements = document.querySelectorAll('.expense-item span:nth-child(2)');
        let totalExpenses = 0;
        
        expenseElements.forEach(el => {
            const amount = parseFloat(el.textContent.replace('$', ''));
            if (!isNaN(amount)) {
                totalExpenses += amount;
            }
        });
        
        const available = total - totalExpenses;
        availableMoneyInput.value = `$${available.toFixed(2)}`;
        
        // Change color based on available money
        if (available < 0) {
            availableMoneyInput.style.color = '#f44336';
        } else if (available < total * 0.3) {
            availableMoneyInput.style.color = '#FFA500';
        } else {
            availableMoneyInput.style.color = '#2E7D32';
        }
    }
    
    function showMessage(text, type) {
        // Remove any existing messages first
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = text;
        
        // Insert message at the top of the container
        const container = document.querySelector('.container');
        container.insertBefore(messageDiv, container.firstChild);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
});