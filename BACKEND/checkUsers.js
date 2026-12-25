require("dotenv").config();
const mongoose = require("mongoose");

async function checkUsers() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();

        console.log(
            "Collections:",
            collections.map((c) => c.name)
        );

        const users = db.collection("users");

        const accounts = await users
            .find({}, { projection: { email: 1, name: 1 } })
            .toArray();

        console.log("Registered Accounts:");

        accounts.forEach((user) => {
            console.log("Email:", user.email);
        });

        await mongoose.disconnect();
    } catch (error) {
        console.log("ERROR:", error.message);
    }
}

checkUsers();