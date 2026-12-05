import dotenv from "dotenv";
dotenv.config();

const app = express();

import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 8000;

async function startServer() {
  try {
    // Connect to MongoDB before starting the server
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`D'Tarang API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
