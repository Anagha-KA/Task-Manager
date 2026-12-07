function notFound(req, res) {
  res.status(404).json({ message: "Endpoint not found" });
}

function errorHandler(error, req, res, next) {
  console.error(error);

  if (res.headersSent) return next(error);

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "Invalid request data" });
  }

  res.status(500).json({ message: "Server error" });
}

module.exports = { notFound, errorHandler };