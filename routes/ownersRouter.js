const express = require("express");
const router = express.Router();
const ownerModel = require("../models/ownerModel");
const productModel = require("../models/productModel");
const userModel = require("../models/userModel");
const orderModel = require("../models/orderModel");
const bcrypt = require("bcrypt");
const { requireOwner } = require("../middlewares/requireOwner");

if(process.env.NODE_ENV === "development"){
    router.post("/create", async function(req, res){
        let owners = await ownerModel.find();
        if(owners.length > 0){
            return res
            .status(400)
            .send("Owners already exist");
    }
    let {fullname, email, password} = req.body;
    const hash = await bcrypt.hash(password, 10);
    let createdOwner = await ownerModel.create({
        fullname,
        email: email.toLowerCase().trim(),
        password: hash,
        role: "owner",
    });
    res.status(200).send(createdOwner);
});
}

router.get("/admin", requireOwner, function(req, res){
    res.render("createProduct");
})

router.get("/dashboard", requireOwner, async function(req, res){
    const [products, users, orders] = await Promise.all([
        productModel.find().sort({ createdAt: -1 }),
        userModel.find().select("-password").sort({ createdAt: -1 }),
        orderModel.find().populate("user", "fullname email").sort({ createdAt: -1 }),
    ]);

    const revenue = orders.reduce((sum, order) => sum + order.total, 0);

    res.render("dashboard", {
        products,
        users,
        orders,
        revenue,
    });
})

router.get("/logout", function(req, res){
    res.clearCookie("token");
    res.redirect("/");
})


module.exports = router;
