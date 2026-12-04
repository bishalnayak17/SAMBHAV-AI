require("dotenv").config();
const app = require("./app");
const PORT = Number(process.env.PORT) || 5001;

const appListen = async () => {
  await require("./config/db").schemaReady;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

appListen().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});