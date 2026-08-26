require("dotenv").config();
const express = require("express");
const cors = require("cors");
const generateRouter = require("./routes/generate");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.WEB_ORIGIN || "*" }));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/", generateRouter);

app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
