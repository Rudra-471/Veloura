const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    image: Buffer,
    description: {
        type: String,
        default: "",
        trim: true,
    },
    discount: {
        type: Number,
        min: 0,
        default: 0
    },
    stock: {
        type: Number,
        min: 0,
        default: 0
    },
    category: {
        type: String,
        default: "General"
    },
    rating: {
        type: Number,
        default: 4.0
    },
    featured: {
        type: Boolean,
        default: false,
    },
    bgcolor: String,
    panelcolor: String,
    textcolor: String
}, { timestamps: true });

module.exports = mongoose.model("product", productSchema);
