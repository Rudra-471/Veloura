const mongoose = require("mongoose");
const dbgr = require("debug")("development:mongoose");
const config = require("config");

mongoose
.connect(`${process.env.MONGO_URI || config.get("MONGO_URI")}/scatch`)
.then(function(){
    console.log("Connected to MongoDB");
})
.catch(function(err){
    dbgr("Error connecting to MongoDB:", err);
});

module.exports = mongoose.connection;

