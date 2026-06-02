const UserModel = require('../models/user.model');
const { sendSuccess, sendNotFound } = require('../utils/response');


const getUsers = async (req, res, next) => {
  try {
    const { role, limit = 20, offset = 0 } = req.query;
    
    const queryFilter = {};
    if (role) queryFilter.role = role;

    const users = await UserModel.find(queryFilter)
      .sort({ created_at: -1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit));

    const total = await UserModel.countDocuments(queryFilter);

    const safeUsers = users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      is_active: u.is_active,
      created_at: u.created_at,
      updated_at: u.updated_at
    }));

    return sendSuccess(res, safeUsers, 'Users retrieved', 200, {
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (err) { next(err); }
};


const getUserById = async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) return sendNotFound(res, 'User not found');
    
    return sendSuccess(res, {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
      created_at: user.created_at
    });
  } catch (err) { next(err); }
};


const deactivateUser = async (req, res, next) => {
  try {
    const result = await UserModel.deactivate(req.params.id);
    if (!result) return sendNotFound(res, 'User not found');
    return sendSuccess(res, null, 'User deactivated');
  } catch (err) { next(err); }
};

module.exports = { getUsers, getUserById, deactivateUser };