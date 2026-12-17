const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function signAccessToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET || "dev_access_secret", {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m",
  });
}

function signRefreshToken(userId) {
  const days = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS) || 1;
  return jwt.sign(
    { userId, jti: crypto.randomUUID() },
    process.env.JWT_REFRESH_SECRET || "dev_refresh_secret",
    { expiresIn: `${days}d` },
  );
}

async function issueTokenPair(user) {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  const days = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS) || 1;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  const now = new Date();
  const validTokens = (user.refreshTokens || []).filter(
    (item) => item.expiresAt > now,
  );
  validTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt,
  });

  user.refreshTokens = validTokens;
  await user.save();

  return { accessToken, refreshToken };
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    defaultGroup: user.defaultGroup,
    defaultRecipient: user.defaultRecipient,
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password, defaultGroup, defaultRecipient } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Thiếu name, email hoặc password" });
    }

    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      defaultGroup: defaultGroup || "",
      defaultRecipient: defaultRecipient || "",
    });

    const tokens = await issueTokenPair(user);

    return res.status(201).json({
      ...tokens,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập tài khoản và mật khẩu" });
    }
    console.log("WHATHREE", req.body)
    const user = await User.findOne({
      username: username.trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Tài khoản đã bị khóa" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu" });
    }

    const tokens = await issueTokenPair(user);

    return res.json({
      ...tokens,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({
        code: "NO_REFRESH_TOKEN",
        message: "Thiếu refresh token",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || "dev_refresh_secret",
    );

    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        code: "USER_INACTIVE",
        message: "Tài khoản không hợp lệ",
      });
    }

    const tokenHash = hashToken(refreshToken);
    const now = new Date();
    const matched = (user.refreshTokens || []).find(
      (item) => item.tokenHash === tokenHash && item.expiresAt > now,
    );

    if (!matched) {
      return res.status(401).json({
        code: "REFRESH_REVOKED",
        message: "Refresh token không hợp lệ hoặc đã hết hạn",
      });
    }

    // Xoay vòng: xóa token cũ, cấp cặp mới
    user.refreshTokens = user.refreshTokens.filter(
      (item) => item.tokenHash !== tokenHash,
    );
    const tokens = await issueTokenPair(user);

    return res.json(tokens);
  } catch (_err) {
    return res.status(401).json({
      code: "REFRESH_EXPIRED",
      message: "Phiên đăng nhập 1 ngày đã hết hạn, vui lòng đăng nhập lại",
    });
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await User.updateOne(
        { "refreshTokens.tokenHash": tokenHash },
        { $pull: { refreshTokens: { tokenHash } } },
      );
    }
    return res.json({ message: "Đã đăng xuất" });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res) {
  return res.json(formatUser(req.user));
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
};
