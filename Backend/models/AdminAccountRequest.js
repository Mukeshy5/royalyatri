const mongoose = require('mongoose')

const adminAccountRequestSchema = new mongoose.Schema({
  displayName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  passwordHash: {
    type: String,
    select: false,
    default: '',
    required() { return this.status === 'pending' },
  },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
  reviewedAt: { type: Date, default: null },
}, { timestamps: true })

adminAccountRequestSchema.index(
  { email: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } },
)

module.exports = mongoose.models.AdminAccountRequest ||
  mongoose.model('AdminAccountRequest', adminAccountRequestSchema)
