const express = require("express");
const router = express.Router();
const productModel = require("../models/productModel");
const userModel = require("../models/userModel");
const upload = require("../config/multer-config");
const { requireLogin } = require("../middlewares/requireLogin");
const { requireOwner } = require("../middlewares/requireOwner");

router.get("/", async function(req, res){
    try {
        let query = {};
        let sort = { createdAt: -1 };

        if (req.query.search) {
            query.name = { $regex: req.query.search.trim(), $options: "i" };
        }

        if (req.query.stock === "in") query.stock = { $gt: 0 };
        if (req.query.stock === "out") query.stock = 0;
        if (req.query.discount === "true") query.discount = { $gt: 0 };
        if (req.query.featured === "true") query.featured = true;

        if (req.query.sort === "price-low") sort = { price: 1 };
        if (req.query.sort === "price-high") sort = { price: -1 };
        if (req.query.sort === "rating") sort = { rating: -1 };

        let products = await productModel.find(query).sort(sort);
        let cartCount = 0;

        if (req.user && req.user.role === "user") {
            const user = await userModel.findById(req.user.id).select("cart");
            cartCount = user ? user.cart.length : 0;
        }

        res.render("products", {
            products,
            isLoggedin: !!req.user && req.user.role === "user",
            search: req.query.search || "",
            filters: req.query,
            cartCount,
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Unable to load products");
    }
});

router.get("/buy/:id", requireLogin, async (req, res) => {
    const product = await productModel.findById(req.params.id);

    if (!product) {
        req.flash("error", "Product not found");
        return res.redirect("/products");
    }

    if (product.stock <= 0) {
        req.flash("error", "This product is out of stock");
        return res.redirect("/products");
    }

    res.render("buyNow", { product });
});

router.get("/create", requireOwner, function(req, res){
    res.redirect("/owners/admin");
});

router.post("/create", requireOwner, upload.single("image"), async function(req, res){
    try {
        let {
            name,
            price,
            discount,
            stock,
            category,
            rating,
            description,
            bgcolor,
            panelcolor,
            textcolor,
            featured,
        } = req.body;

        if (!name || price === undefined) {
            req.flash("error", "Product name and price are required");
            return res.redirect("/owners/admin");
        }

        await productModel.create({
            image: req.file ? req.file.buffer : null,
            name,
            price: Number(price) || 0,
            discount: Number(discount) || 0,
            stock: Number(stock) || 0,
            category: category || "General",
            rating: Number(rating) || 4,
            description,
            bgcolor,
            panelcolor,
            textcolor,
            featured: featured === "on",
        })
        req.flash("success", "Product created successfully");
        res.redirect("/owners/admin");
    }
    catch(err){
        console.log(err);
        res.status(500).send("Internal Server Error");
    }
});

module.exports = router;
