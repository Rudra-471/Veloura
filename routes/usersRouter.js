const express = require("express");
const router = express.Router();
const { registerUser, loginUser, logoutUser } = require("../controllers/authController");

router.get("/", function(req, res){
    res.send("user");
});
router.get("/register", function(req, res){
    res.render("register", {
        redirect: req.query.redirect || "/products",
    });
});
router.get("/login", function(req, res){
    res.render("login", {
        redirect: req.query.redirect || "/products",
    });
});
router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/logout", logoutUser);

router.get("/login-required", (req, res) => {
    req.flash("error", "Please login first!");
    res.redirect("/users/login");
});



module.exports = router;
