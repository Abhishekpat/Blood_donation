const mongoose = require('mongoose');

const thankYouMessageSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patientName: { type: String, required: true, trim: true },
  patientAge: { type: Number },
  message: { type: String, required: true },
  messageType: { 
    type: String, 
    required: true, 
    enum: ['text', 'audio', 'video'], 
    default: 'text' 
  },
  mediaUrl: { type: String }, // For audio/video messages
  hospital: { type: String, required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  donationDate: { type: Date, required: true },
  bloodGroup: { type: String, required: true },
  relationship: { 
    type: String, 
    enum: ['Patient', 'Family Member', 'Friend', 'Doctor', 'Nurse'], 
    default: 'Patient' 
  },
  isModerated: { type: Boolean, default: false },
  moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  moderatedAt: { type: Date },
  moderationNotes: { type: String },
  isPublic: { type: Boolean, default: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reports: [{
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: { 
      type: String, 
      enum: ['Inappropriate Content', 'Spam', 'False Information', 'Other'] 
    },
    description: { type: String },
    reportedAt: { type: Date, default: Date.now }
  }],
  tags: [{ type: String }], // e.g., ['heartwarming', 'emergency', 'surgery']
  language: { type: String, default: 'en' },
  isAnonymous: { type: Boolean, default: false },
  verificationStatus: { 
    type: String, 
    enum: ['Pending', 'Verified', 'Rejected'], 
    default: 'Pending' 
  }
}, {
  timestamps: true
});

// Add like to message
thankYouMessageSchema.methods.addLike = function(userId) {
  if (!this.likes.includes(userId)) {
    this.likes.push(userId);
  }
};

// Remove like from message
thankYouMessageSchema.methods.removeLike = function(userId) {
  this.likes = this.likes.filter(like => like.toString() !== userId.toString());
};

// Report message
thankYouMessageSchema.methods.reportMessage = function(reportedBy, reason, description) {
  this.reports.push({
    reportedBy,
    reason,
    description
  });
  
  // Auto-hide if multiple reports
  if (this.reports.length >= 3) {
    this.isPublic = false;
  }
};

module.exports = mongoose.model('ThankYouMessage', thankYouMessageSchema);