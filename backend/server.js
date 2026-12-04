require("dotenv").config();
const app = require("./app");
const PORT = Number(process.env.PORT) || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
Bicky1234;
