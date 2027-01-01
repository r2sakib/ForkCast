// index.js
// Starts the server. Run it with:  npm run dev   (restarts when you save a file)
const os = require("os");
const path = require("path");

// 1) Read server/.env into process.env (built into Node 20.12+, no package needed).
//    This must happen BEFORE app.js is loaded, because db/index.js reads DB_FILE.
try {
  process.loadEnvFile(path.join(__dirname, ".env"));
} catch {
  console.warn("No .env file found. Copy .env.example to .env");
}
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy .env.example to .env and set it.");
  process.exit(1);
}

const app = require("./app");
const PORT = Number(process.env.PORT) || 3000;

// "0.0.0.0" = accept connections from other devices on the Wi-Fi (your phone), not only this laptop
app.listen(PORT, "0.0.0.0", () => {
  console.log(`ForkCast API on http://localhost:${PORT}/api`);
  // Print the laptop's Wi-Fi addresses: one of them goes into the app's .env.local
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list ?? []) {
      if (net.family === "IPv4" && !net.internal) {
        console.log(`  phone: EXPO_PUBLIC_API_URL=http://${net.address}:${PORT}/api`);
      }
    }
  }
});
