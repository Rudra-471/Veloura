const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "product",
        required: true,
    },
    name: String,
    price: Number,
    discount: {
        type: Number,
        default: 0,
    },
    quantity: {
        type: Number,
        default: 1,
        min: 1,
    },
}, { _id: false });

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    items: [orderItemSchema],
    total: {
        type: Number,
        required: true,
        min: 0,
    },
    status: {
        type: String,
        enum: ["Placed", "Packed", "Shipped", "Delivered", "Cancelled"],
        default: "Placed",
    },
    shippingAddress: {
        fullname: String,
        phone: String,
        address: String,
        city: String,
        pincode: String,
    },
}, { timestamps: true });

module.exports = mongoose.model("order", orderSchema);
