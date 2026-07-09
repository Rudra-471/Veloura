const jwt = require("jsonwebtoken");

module.exports.generatetoken = function(user){
    const modelName = user.constructor && user.constructor.modelName;

    return jwt.sign({
        email: user.email,
        id: user._id,
        role: user.role || (modelName === "owner" ? "owner" : "user")

    }, process.env.JWT_KEY);
}
