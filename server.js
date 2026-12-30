
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import sequelize from "./config/database.js";
import sessionStore from "./config/sessionStore.js";

const PORT = process.env.PORT || 3000;

async function createServer() {
    try {
        await sequelize.authenticate();

        console.log("Database Connected Successfully");

        await sequelize.sync();

        await sessionStore.sync();

        console.log("Tables Synced Successfully");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`LMS Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error("Server Startup Error:", err);
        process.exit(1);
    }
}

createServer();
