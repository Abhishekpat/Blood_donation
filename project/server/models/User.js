const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  color: { type: String, required: true },
  requirements: { type: String, required: true },
  earnedAt: { type: Date, default: Date.now }
});

const donationRecordSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  hospital: { type: String, required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  bloodGroup: { type: String, required: true },
  unitsContributed: { type: Number, required: true, default: 1 },
  pointsEarned: { type: Number, required: true, default: 250 },
  campaign: { type: String },
  verified: { type: Boolean, default: false },
  certificateUrl: { type: String }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  age: { type: Number, min: 18, max: 65 },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  bloodGroup: { 
    type: String, 
    required: true, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] 
  },
  address: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  contact: { type: String },
  diseases: { type: String, default: '' },
  userType: { type: String, required: true, enum: ['donor', 'admin'], default: 'donor' },
  availabilityStatus: { 
    type: String, 
    required: true, 
    enum: ['Available', 'Not Available', 'Recently Donated'], 
    default: 'Available' 
  },
  points: { type: Number, default: 0 },
  badges: [badgeSchema],
  rank: { type: String, default: 'New Member' },
  donationHistory: [donationRecordSchema],
  lastDonationDate: { type: Date },
  isVerified: { type: Boolean, default: false },
  profileImage: { type: String },
  joinedGroups: [{ type: mongoose.Schema.Types.ObjectId, ref: 'DonorGroup' }],
  emergencyContact: { type: String },
  medicalConditions: [{ type: String }],
  preferredDonationCenters: [{ type: String }],
  // Legacy location fields for backward compatibility
  location: {
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Update rank based on points
userSchema.methods.updateRank = function() {
  if (this.points >= 5000) {
    this.rank = 'Platinum Donor';
  } else if (this.points >= 2500) {
    this.rank = 'Gold Donor';
  } else if (this.points >= 1000) {
    this.rank = 'Silver Donor';
  } else if (this.points >= 250) {
    this.rank = 'Bronze Donor';
  } else {
    this.rank = 'New Member';
  }
};

// Check if user can donate (3 months gap)
userSchema.methods.canDonate = function() {
  if (!this.lastDonationDate) return true;
  
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  
  return this.lastDonationDate < threeMonthsAgo;
};

// Update availability status
userSchema.methods.updateAvailabilityStatus = function() {
  if (this.canDonate()) {
    this.availabilityStatus = 'Available';
  } else {
    this.availabilityStatus = 'Recently Donated';
  }
};

module.exports = mongoose.model('User', userSchema);