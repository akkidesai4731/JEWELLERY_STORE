import dotenv from "dotenv";

dotenv.config();

console.log("================================");
console.log("DTARANG BACKEND STARTING");
console.log("================================");

async function startServer() {
  try {
    console.log("STEP 1: Importing database config...");

    const { default: connectDB } = await import("./src/config/db.js");

    console.log("STEP 2: Importing Express application...");

    const { default: app } = await import("./src/app.js");

    console.log("STEP 3: Connecting to MongoDB...");

    await connectDB();

    console.log("STEP 4: MongoDB connected.");

    const PORT = process.env.PORT || 8000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log("================================");
      console.log("DTARANG BACKEND STARTED");
      console.log(`PORT: ${PORT}`);
      console.log("================================");
    });
  } catch (error) {
    console.error("================================");
    console.error("BACKEND STARTUP FAILED");
    console.error(error);
    console.error("================================");

    process.exit(1);
  }
}

startServer();
