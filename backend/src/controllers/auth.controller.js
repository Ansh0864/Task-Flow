const UserModel = require('../models/user.model');
const RefreshTokenModel = require('../models/refreshToken.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const {
  sendSuccess, sendCreated, sendError,
  sendUnauthorized,
} = require('../utils/response');
const logger = require('../utils/logger');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const exists = await UserModel.emailExists(email);
    if (exists) {
      return sendError(res, 'Email already registered', 409);
    }

    const user = await UserModel.create({ name, email, password, role });

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id, role: user.role });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await RefreshTokenModel.create({ user_id: user._id, token: refreshToken, expires_at: expiresAt });

    logger.info('New user registered via MongoDB', { userId: user._id, email: user.email });

    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_active: user.is_active
    };

    return sendCreated(res, { user: safeUser, accessToken, refreshToken }, 'Registration successful');
  } catch (err) {
    next(err);
  }
};


const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email: email.toLowerCase(), is_active: true });
    if (!user) {
      return sendUnauthorized(res, 'Invalid email or password');
    }

    const passwordValid = await user.verifyPassword(password);
    if (!passwordValid) {
      return sendUnauthorized(res, 'Invalid email or password');
    }

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id, role: user.role });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    await RefreshTokenModel.create({ user_id: user._id, token: refreshToken, expires_at: expiresAt });

    logger.info('User logged in via MongoDB', { userId: user._id });

    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_active: user.is_active
    };

    return sendSuccess(res, { user: safeUser, accessToken, refreshToken }, 'Login successful');
  } catch (err) {
    next(err);
  }
};


const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return sendUnauthorized(res, 'Refresh token required');

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return sendUnauthorized(res, 'Invalid or expired refresh token');
    }

    const stored = await RefreshTokenModel.findOne({ token: refreshToken, expires_at: { $gt: new Date() } });
    if (!stored) {
      return sendUnauthorized(res, 'Refresh token revoked or expired');
    }

    await RefreshTokenModel.deleteOne({ token: refreshToken });

    const user = await UserModel.findById(decoded.id);
    if (!user || !user.is_active) {
      return sendUnauthorized(res, 'User profile disabled');
    }

    const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
    const newRefreshToken = generateRefreshToken({ id: user._id, role: user.role });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    await RefreshTokenModel.create({ user_id: user._id, token: newRefreshToken, expires_at: expiresAt });

    return sendSuccess(res, {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    }, 'Tokens refreshed');
  } catch (err) {
    next(err);
  }
};


const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await RefreshTokenModel.deleteOne({ token: refreshToken });
    }
    logger.info('User logged out', { userId: req.user?.id });
    return sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};


const getMe = async (req, res) => {
  return sendSuccess(res, req.user, 'User profile retrieved');
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await UserModel.findById(req.user.id);
    const valid = await user.verifyPassword(currentPassword);
    if (!valid) return sendError(res, 'Current password is incorrect', 400);

    user.password = newPassword;
    await user.save();
    await RefreshTokenModel.deleteMany({ user_id: user._id });

    return sendSuccess(res, null, 'Password updated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refresh, logout, getMe, changePassword };