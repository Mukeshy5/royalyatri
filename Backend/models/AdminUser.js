const mongoose = require('mongoose')

const adminUserSchema = new mongoose.Schema({
  displayName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin'], default: 'admin' },
}, { timestamps: true })

module.exports = mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema)
