const mongoose = require("mongoose");

const connectDB = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Mongodb connected to the student api");
    }catch(err){
        console.error("Failed to connect to the mongo db : " , err.message);
        process.exit(1);
    }
};


module.exports = connectDB;