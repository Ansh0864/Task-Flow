const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ['user', 'admin'], default: 'user' },
  is_active: { type: Boolean, default: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });


userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  
  const SALT_ROUNDS = 12;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.methods.verifyPassword = async function(plainText) {
  return bcrypt.compare(plainText, this.password);
};

userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase(), is_active: true });
};

userSchema.statics.emailExists = async function(email) {
  const count = await this.countDocuments({ email: email.toLowerCase() });
  return count > 0;
};

userSchema.statics.deactivate = function(id) {
  return this.findByIdAndUpdate(id, { is_active: false }, { new: true });
};

module.exports = mongoose.model('User', userSchema);