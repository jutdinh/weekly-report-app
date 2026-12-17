const express = require("express");
const cors = require("cors");
const apiRouter = require("./routes");
const { errorHandler } = require("./middlewares/error.middleware");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN,
  }),
);
app.use(express.json({ limit: "5mb" }));

app.use("/api", apiRouter);
app.use(errorHandler);

module.exports = app;
