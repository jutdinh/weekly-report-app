const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({
        code: "NO_TOKEN",
        message: "Chưa đăng nhập",
      });
    }

    const secret = process.env.JWT_SECRET || "dev_access_secret";
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.userId).lean();
    if (!user || !user.isActive) {
      return res.status(401).json({
        code: "USER_INACTIVE",
        message: "Tài khoản không hợp lệ hoặc đã bị khóa",
      });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        code: "TOKEN_EXPIRED",
        message: "Access token đã hết hạn",
      });
    }

    return res.status(401).json({
      code: "INVALID_TOKEN",
      message: "Token không hợp lệ",
    });
  }
}

module.exports = { requireAuth };
