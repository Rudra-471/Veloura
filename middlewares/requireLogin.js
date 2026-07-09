const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

exports.requireLogin = async (req, res, next) => {
    const token = req.cookies.token;
    if (!token) {
        return res.redirect("/users/login?redirect=" + encodeURIComponent(req.originalUrl));
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_KEY);
        if (decoded.role !== "user") {
            req.flash("error", "Please login with a customer account");
            return res.redirect("/users/login?redirect=" + encodeURIComponent(req.originalUrl));
        }

        const user = await userModel.findById(decoded.id).select("-password");
        if (!user) {
            req.flash("error", "Please login again");
            return res.redirect("/users/login?redirect=" + encodeURIComponent(req.originalUrl));
        }

        req.user = user;
        next();
    } catch (err) {
        return res.redirect("/users/login");
    }
};
