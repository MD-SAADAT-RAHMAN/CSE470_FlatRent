// backend/models/User.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

// Pre-save hook to hash the password before saving it to the database
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();  // If the password was not changed skip the hashing part 
  this.password = await bcrypt.hash(this.password, 10); // the password is hashed using bcrypt if changed
  next();
});

// Method to compare password with hashed password
userSchema.methods.comparePassword = function (password) {  //  check if a plain text password matches the hashed password 
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
