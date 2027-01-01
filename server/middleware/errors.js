// middleware/errors.js
// The last two middleware in app.js.
const { HttpError } = require("../utils/http-error");

const STATUS_NAMES = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  500: "Internal Server Error",
};

// No route matched the URL
function notFound(req, res, next) {
  next(new HttpError(404, `Cannot ${req.method} ${req.originalUrl}`));
}

// Express knows this is the error handler because it has FOUR parameters.
// Every "throw" in a route (also inside async functions, Express 5) ends up here.
function errorHandler(err, req, res, next) {
  let status = 500;
  let message = "Something went wrong on the server";

  if (err instanceof HttpError) {
    status = err.status;
    message = err.messages;
  } else if (err.type === "entity.parse.failed") {
    // express.json() could not read the body
    status = 400;
    message = "The request body is not valid JSON";
  } else {
    console.error(err); // a real bug: print the stack trace in the server terminal
  }

  res.status(status).json({ statusCode: status, message, error: STATUS_NAMES[status] ?? "Error" });
}

module.exports = { errorHandler, notFound };
