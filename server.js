const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

// Import models
const Money = require('./models/Money');
const Debt = require('./models/Debt');
const Expense = require('./models/Expense');

const app = express();
const port = 8081;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Database connection
async function connectDB() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/moneyManager', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('MongoDB connected successfully');
        
        // Initialize money document if it doesn't exist
        await initializeMoneyDocument();
    } catch (err) {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    }
}

async function initializeMoneyDocument() {
    const existingMoney = await Money.findOne();
    if (!existingMoney) {
        await Money.create({ totalAmount: 0 });
        console.log('Initial money document created');
    }
}

// Connect to DB before starting server
connectDB().then(() => {
    // Money Endpoints
    app.get('/api/money', async (req, res) => {
        try {
            const money = await Money.findOne();
            res.json(money || { totalAmount: 0 });
        } catch (err) {
            console.error('Error in /api/money:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.post('/api/money', async (req, res) => {
        try {
            const amount = parseFloat(req.body.totalAmount);
            if (isNaN(amount)) {
                return res.status(400).json({ error: 'Invalid amount' });
            }

            const money = await Money.findOneAndUpdate(
                {},
                { totalAmount: amount },
                { new: true, upsert: true }
            );
            res.json(money);
        } catch (err) {
            console.error('Error in POST /api/money:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Debt Endpoints
    app.get('/api/debts', async (req, res) => {
        try {
            const debts = await Debt.find().sort({ date: -1 });
            res.json(debts);
        } catch (err) {
            console.error('Error in /api/debts:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.post('/api/debts', async (req, res) => {
        try {
            const { name, amount } = req.body;
            
            if (!name || typeof amount !== 'number') {
                return res.status(400).json({ error: 'Name and amount are required' });
            }

            const newDebt = await Debt.create({ name, amount });
            res.status(201).json(newDebt);
        } catch (err) {
            console.error('Error in POST /api/debts:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.delete('/api/debts/:id', async (req, res) => {
        try {
            await Debt.findByIdAndDelete(req.params.id);
            res.json({ message: 'Debt deleted successfully' });
        } catch (err) {
            console.error('Error deleting debt:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Expense Endpoints
    app.get('/api/expenses', async (req, res) => {
        try {
            const expenses = await Expense.find().sort({ date: -1 });
            res.json(expenses);
        } catch (err) {
            console.error('Error in /api/expenses:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.post('/api/expenses', async (req, res) => {
        try {
            const { description, amount } = req.body;
            
            if (!description || typeof amount !== 'number') {
                return res.status(400).json({ error: 'Description and amount are required' });
            }

            const newExpense = await Expense.create({ description, amount });
            res.status(201).json(newExpense);
        } catch (err) {
            console.error('Error in POST /api/expenses:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.delete('/api/expenses/:id', async (req, res) => {
        try {
            await Expense.findByIdAndDelete(req.params.id);
            res.json({ message: 'Expense deleted successfully' });
        } catch (err) {
            console.error('Error deleting expense:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Serve frontend
    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });

    // Start server
    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
    });
}).catch(err => {
    console.error('Failed to start server:', err);
});

// Error handling
process.on('unhandledRejection', (err) => {
    console.error('Unhandled rejection:', err);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
    process.exit(1);
});