const mongoose = require('mongoose');

const moneySchema = new mongoose.Schema({
    totalAmount: {
        type: Number,
        required: true,
        default: 0
    }
});

// Create and export the model
const Money = mongoose.model('Money', moneySchema);
module.exports = Money;