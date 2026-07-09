const express = require("express");
const router = express.Router();

const userModel = require("../models/userModel");
const productModel = require("../models/productModel");
const orderModel = require("../models/orderModel");
const { requireLogin } = require("../middlewares/requireLogin");

async function addToCart(req, res) {
    const product = await productModel.findById(req.params.id);

    if (!product) {
        req.flash("error", "Product not found");
        return res.redirect("/products");
    }

    if (product.stock <= 0) {
        req.flash("error", "This product is out of stock");
        return res.redirect("/products");
    }

    const user = await userModel.findById(req.user.id).select("cart");
    const alreadyInCart = user.cart.some((item) => item.toString() === product._id.toString());

    if (!alreadyInCart) {
        await userModel.updateOne(
            { _id: req.user.id },
            { $addToSet: { cart: product._id } },
            { runValidators: false }
        );
        req.flash("success", "Product added to cart");
    } else {
        req.flash("success", "Product is already in your cart");
    }

    res.redirect(req.body.redirectTo || "/products");
}

router.get("/", requireLogin, async (req, res) => {
    const user = await userModel.findById(req.user.id).populate("cart");
    const products = user ? user.cart.filter(Boolean) : [];
    res.render("cart", { cart: products });
});

router.get("/add/:id", requireLogin, addToCart);
router.post("/add/:id", requireLogin, addToCart);

router.post("/remove/:id", requireLogin, async (req, res) => {
    await userModel.updateOne(
        { _id: req.user.id },
        { $pull: { cart: req.params.id } },
        { runValidators: false }
    );
    req.flash("success", "Product removed from cart");
    res.redirect("/cart");
});

router.post("/checkout", requireLogin, async (req, res) => {
    const user = await userModel.findById(req.user.id).populate("cart");
    const products = user ? user.cart.filter(Boolean) : [];

    if (products.length === 0) {
        req.flash("error", "Your cart is empty");
        return res.redirect("/cart");
    }

    const outOfStock = products.find((product) => product.stock <= 0);
    if (outOfStock) {
        req.flash("error", `${outOfStock.name} is out of stock`);
        return res.redirect("/cart");
    }

    const items = products.map((product) => ({
        product: product._id,
        name: product.name,
        price: product.price,
        discount: product.discount || 0,
        quantity: 1,
    }));

    const total = items.reduce((sum, item) => {
        const discountedPrice = item.price - (item.price * item.discount / 100);
        return sum + Math.max(discountedPrice, 0);
    }, 0);

    const order = await orderModel.create({
        user: user._id,
        items,
        total,
        shippingAddress: {
            fullname: req.body.fullname || user.fullname,
            phone: req.body.phone,
            address: req.body.address,
            city: req.body.city,
            pincode: req.body.pincode,
        },
    });

    await Promise.all(products.map((product) => {
        product.stock = Math.max(product.stock - 1, 0);
        return product.save();
    }));

    await userModel.updateOne(
        { _id: user._id },
        {
            $push: { orders: order._id },
            $set: { cart: [] },
        },
        { runValidators: false }
    );

    req.flash("success", "Order placed successfully");
    res.redirect(`/cart/order/${order._id}`);
});

router.get("/order/:id", requireLogin, async (req, res) => {
    const order = await orderModel.findOne({
        _id: req.params.id,
        user: req.user.id,
    });

    if (!order) {
        req.flash("error", "Order not found");
        return res.redirect("/cart");
    }

    res.render("orderSuccess", { order });
});

module.exports = router;
