const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, required: true, unique: true },
  expires_at: { type: Date, required: true }
}, { timestamps: { createdAt: 'created_at' } });

refreshTokenSchema.statics.findByToken = function(token) {
  return this.findOne({ token, expires_at: { $gt: new Date() } }).populate('user_id');
};

refreshTokenSchema.statics.deleteByToken = function(token) {
  return this.deleteOne({ token });
};

refreshTokenSchema.statics.deleteAllForUser = function(userId) {
  return this.deleteMany({ user_id: userId });
};

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);