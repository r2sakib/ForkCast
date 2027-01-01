// app.js
// Builds the Express app: middleware first, then the routers, then the error handlers.
// The ORDER of app.use() calls matters: Express tries them from top to bottom.
const express = require("express");
const cors = require("cors");
const { errorHandler, notFound } = require("./middleware/errors");
const authRouter = require("./routes/auth");

const app = express();

app.use(cors()); // allow requests from the web version of the app (press w in Expo)
app.use(express.json()); // turn a JSON request body into req.body

// Log every request with its status and time, e.g.  POST /api/foods 201 12ms
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter); // Member 2

// Must stay LAST: no route matched -> 404, something threw -> error JSON
app.use(notFound);
app.use(errorHandler);

module.exports = app;