const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    cart: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "product",
    }],
    orders: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "order",
    }],
    contact: Number,
    picture: String
}, { timestamps: true })

module.exports = mongoose.model("user", userSchema);
