const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { generatetoken } = require("../utils/generatetoken");
const ownerModel = require("../models/ownerModel");

function safeRedirectPath(path, fallback = "/products") {
    if (!path || typeof path !== "string") return fallback;
    if (!path.startsWith("/") || path.startsWith("//")) return fallback;
    return path;
}

module.exports.registerUser = async function(req, res){
    try{
    let {fullname, email, password} = req.body;
    email = email && email.toLowerCase().trim();

    let user = await userModel.findOne({email});
    if(user){
        req.flash("error", "User already exists, please LogIn");
        return res.redirect("/users/register");
    }

    bcrypt.genSalt(10, function(err, salt) {
        bcrypt.hash(password, salt, async function(err, hash) {
            if(err){
                return res.status(500).send("Error hashing password");
            }
            else {
                let user = await userModel.create({
                    fullname,
                    email,
                    password: hash
                });
                
                let token = generatetoken(user);
                res.cookie("token", token, { httpOnly: true });
                const redirect = safeRedirectPath(req.query.redirect);
                res.redirect(redirect);
            }
        });
    });

    
    }
    catch(err){
        res.status(400).send(err.message);
    }
    
}

module.exports.loginUser = async function(req, res){
    let {email, password} = req.body;
    email = email && email.toLowerCase().trim();
    
    let owner = await ownerModel.findOne({ email });
    

    if (owner) {
        bcrypt.compare(password, owner.password, function(err, result) {
            if (err) {
                return res.status(500).send("Error comparing passwords");
            }
            if (result) {
                let token = generatetoken(owner);
                res.cookie("token", token, { httpOnly: true });
                return res.redirect("/owners/admin");
              
            }
            return res.status(400).send("Invalid credentials");
        });
        return;
    }
    let user = await userModel.findOne({email});
     
    if (!user) {
        req.flash("error", "User not found! Please register first.");
        return res.redirect("/users/login");
    }
    bcrypt.compare(password, user.password, function(err, result) {
        if(err){
            return res.status(500).send("Error comparing passwords");
        }
        if(result){
            let token = generatetoken(user);
            res.cookie("token", token, { httpOnly: true });
            const redirect = safeRedirectPath(req.query.redirect);
            res.redirect(redirect);
        }
        else{
            res.status(400).send("Invalid credentials");
        }
    });
}

module.exports.logoutUser = function(req, res){
    res.clearCookie("token");
    res.redirect("/");
}
