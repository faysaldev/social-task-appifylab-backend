import dotenv from "dotenv";
import http from "http";
import app from "./server";
import setUpSocketIO from "./config/socketio";
import connectionToDb from "./config/db";

dotenv.config();

const PORT = process.env.PORT || 3000;

async function main() {
  try {
    // Connect to MongoDB
    await connectionToDb();
    console.log("Connected to the database");

    // Create HTTP server
    const server = http.createServer(app);

    // Initialize Socket.IO
    setUpSocketIO(server);

    // Create upload directories
    const fs = require("fs");
    const dirs = [
      "./public/uploads/users",
      "./public/uploads/posts",
      "./public/uploads/stories",
    ];
    for (const dir of dirs) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Start server
    server.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error starting the server:", error);
    process.exit(1);
  }
}

main();
