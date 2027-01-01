// utils/http-error.js
// Throw an HttpError anywhere in a route, and middleware/errors.js turns it
// into the JSON the app already understands (see src/utils/errors.ts in the app):
//   { "statusCode": 404, "message": "Food not found", "error": "Not Found" }
// message can be ONE sentence or a LIST of problems (for 400 validation errors).
class HttpError extends Error {
  constructor(status, message) {
    super(Array.isArray(message) ? message.join(", ") : message);
    this.status = status;
    this.messages = message; // keep the list as it is
  }
}

module.exports = { HttpError };
