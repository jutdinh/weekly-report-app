require("dotenv").config();
const app = require("./app");
const { connectDB } = require("./config/db");
const { seedSupportUser } = require("./config/seedSupportUser");

const PORT = Number(process.env.PORT);

async function start() {
  try {
    await connectDB();
    await seedSupportUser();

    app.listen(PORT, () => {
      console.log(`[Server] Running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("[Server] Failed to start:", err);
    process.exit(1);
  }
}

start();
