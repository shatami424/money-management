const mongoose = require('mongoose');

const debtSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

//module.exports = mongoose.model('Debt', debtSchema);

const Debt = mongoose.model('Debt', debtSchema);
module.exports = Debt;