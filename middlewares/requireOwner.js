const jwt = require("jsonwebtoken");
const ownerModel = require("../models/ownerModel");

exports.requireOwner = async (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        req.flash("error", "Owner login required");
        return res.redirect("/users/login?redirect=" + encodeURIComponent(req.originalUrl));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_KEY);
        const owner = await ownerModel.findById(decoded.id).select("-password");

        if (!owner || decoded.role !== "owner") {
            req.flash("error", "You are not authorized to access the admin area");
            return res.redirect("/products");
        }

        req.user = owner;
        next();
    } catch (err) {
        req.flash("error", "Owner login required");
        return res.redirect("/users/login?redirect=" + encodeURIComponent(req.originalUrl));
    }
};
