const mongoose =require("mongoose");
const initData = require("./data.js");
const listing = require("../models/listing.js");


const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
 
main().then( () =>{
    console.log("Connected to DB");
}).catch((err) =>{
    console.log(err);
});


async function main(){
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    await listing.deleteMany({});

    initData.data = initData.data.map((obj) => ({
        ...obj,
        owner: "6a8a869a1a665b0ae03c540f"
    }));

    await listing.insertMany(initData.data);

    console.log("data was initialised");
};

initDB();