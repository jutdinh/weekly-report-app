function errorHandler(err, _req, res, _next) {
  console.error("[Server Error]:", err);

  if (err.code === 11000) {
    return res.status(409).json({
      message: "Email đã tồn tại trong hệ thống",
    });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: "Dữ liệu không hợp lệ",
      details: err.message,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      message: "ID không đúng định dạng",
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    message: err.message || "Internal server error",
  });
}

module.exports = { errorHandler };
