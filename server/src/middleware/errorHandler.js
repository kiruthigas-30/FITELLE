const ApiError = require("../utils/ApiError");

// Centralised error handler. Responses have the shape { message, errors: [{ field, message }] }.
// Stack traces are logged on the server only, never sent to the browser.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ApiError) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }

  // Malformed JSON body from express.json()
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body is not valid JSON.", errors: [] });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "The request is too large.", errors: [] });
  }

  // Mongoose schema validation
  if (err.name === "ValidationError") {
    const errors = Object.entries(err.errors).map(([field, e]) => ({ field, message: e.message }));
    return res.status(422).json({ message: "Please fix the highlighted fields.", errors });
  }

  // Invalid ObjectId
  if (err.name === "CastError") {
    return res.status(400).json({ message: "The identifier in this request is not valid.", errors: [] });
  }

  // Duplicate key
  if (err.code === 11000) {
    return res.status(409).json({ message: "This record already exists.", errors: [] });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({ message: "Something went wrong on our side. Please try again.", errors: [] });
}

module.exports = errorHandler;
