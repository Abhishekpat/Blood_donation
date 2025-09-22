const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  }
});

const emergencyRequestSchema = new mongoose.Schema({
  patientName: { type: String, required: true, trim: true },
  bloodGroup: { 
    type: String, 
    required: true, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] 
  },
  unitsNeeded: { type: Number, required: true, min: 1 },
  urgency: { 
    type: String, 
    required: true, 
    enum: ['Critical', 'Urgent', 'Moderate'], 
    default: 'Urgent' 
  },
  hospital: { type: String, required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  location: { type: locationSchema, required: true },
  contactPerson: { type: String, required: true },
  contactNumber: { type: String, required: true },
  alternateContact: { type: String },
  description: { type: String, required: true },
  medicalCondition: { type: String },
  status: { 
    type: String, 
    required: true, 
    enum: ['Active', 'Fulfilled', 'Cancelled', 'Expired'], 
    default: 'Active' 
  },
  radiusKm: { type: Number, required: true, default: 10 },
  maxRadiusKm: { type: Number, default: 50 },
  expiresAt: { type: Date, required: true },
  respondedDonors: [{
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    respondedAt: { type: Date, default: Date.now },
    status: { 
      type: String, 
      enum: ['Interested', 'Confirmed', 'Donated', 'Cancelled'], 
      default: 'Interested' 
    },
    message: { type: String }
  }],
  notificationsSent: [{
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    method: { type: String, enum: ['SMS', 'WhatsApp', 'Call', 'Email'] },
    sentAt: { type: Date, default: Date.now },
    delivered: { type: Boolean, default: false }
  }],
  priority: { type: Number, default: 1 }, // 1-5, 5 being highest
  bloodBankChecked: { type: Boolean, default: false },
  replacementDonors: { type: Number, default: 0 },
  actualDonorsReceived: { type: Number, default: 0 },
  fulfilledAt: { type: Date },
  notes: { type: String },
  flagged: { type: Boolean, default: false },
  flagReason: { type: String }
}, {
  timestamps: true
});

// Auto-expire requests
emergencyRequestSchema.methods.checkExpiry = function() {
  if (new Date() > this.expiresAt && this.status === 'Active') {
    this.status = 'Expired';
  }
};

// Expand search radius if no donors found
emergencyRequestSchema.methods.expandRadius = function() {
  if (this.radiusKm < this.maxRadiusKm) {
    this.radiusKm = Math.min(this.radiusKm + 5, this.maxRadiusKm);
    return true;
  }
  return false;
};

// Calculate priority score
emergencyRequestSchema.methods.calculatePriority = function() {
  let score = 1;
  
  if (this.urgency === 'Critical') score += 3;
  else if (this.urgency === 'Urgent') score += 2;
  else score += 1;
  
  // Time factor - more urgent as time passes
  const hoursLeft = (this.expiresAt - new Date()) / (1000 * 60 * 60);
  if (hoursLeft < 6) score += 2;
  else if (hoursLeft < 12) score += 1;
  
  this.priority = Math.min(score, 5);
};

module.exports = mongoose.model('EmergencyRequest', emergencyRequestSchema);