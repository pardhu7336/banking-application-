const mongoose = require('mongoose'); 

function connectDB() {
    mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Database connected successfully");
    })
    .catch((err) => {
        console.error("Database connection error:", err);
        process.exit(1);
    });
}

module.exports = connectDB;