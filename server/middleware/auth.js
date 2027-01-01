// middleware/auth.js
// requireAuth runs BEFORE every protected route. It reads the header
//   Authorization: Bearer <token>
// that the app's Axios interceptor adds (src/services/api.ts), checks the token,
// and puts the logged-in user on req.user. No valid token -> 401, and the app logs out.
const jwt = require("jsonwebtoken");
const db = require("../db");
const { HttpError } = require("../utils/http-error");

const TOKEN_LIFETIME = "7d"; // the user stays logged in for 7 days

const findUserById = db.prepare("SELECT id, name, email FROM users WHERE id = ?");

// Creates the token that login and register send back
function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: TOKEN_LIFETIME });
}

function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new HttpError(401, "Unauthorized");
  }

  let payload;
  try {
    // Checks the signature (made with OUR secret) and the expiry date
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, "Unauthorized");
  }

  // The user may have been deleted since the token was made
  const user = findUserById.get(payload.userId);
  if (!user) {
    throw new HttpError(401, "Unauthorized");
  }

  req.user = user; // { id, name, email } for the route that runs next
  next();
}

module.exports = { requireAuth, signToken };
