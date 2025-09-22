const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  hospitalName: { type: String, required: true, trim: true },
  registrationNumber: { type: String, unique: true },
  hospitalType: { 
    type: String, 
    enum: ['Government', 'Private', 'NGO'] 
  },
  address: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  contact: { type: String },
  userType: { type: String, required: true, default: 'hospital' },
  capacity: { type: Number, min: 1 },
  specializations: [{ type: String }],
  verificationStatus: { 
    type: String, 
    required: true, 
    enum: ['Pending', 'Verified', 'Rejected'], 
    default: 'Pending' 
  },
  govtRegistryMatch: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },
  licenseDocument: { type: String },
  establishedYear: { type: Number },
  website: { type: String },
  emergencyContact: { type: String },
  bloodBankLicense: { type: String },
  accreditation: [{ type: String }],
  operatingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  totalDonationsReceived: { type: Number, default: 0 },
  activeRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'EmergencyRequest' }],
  verifiedDonations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'DonationRecord' }],
  // Legacy location fields for backward compatibility
  location: {
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    address: { type: String },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  }
}, {
  timestamps: true
});

// Hash password before saving
hospitalSchema.pre('save', async function(next) {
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
hospitalSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Check if hospital email domain is valid
hospitalSchema.methods.isValidHospitalDomain = function() {
  const hospitalDomains = [
    'hospital.com', 'medical.com', 'healthcare.com', 'clinic.com',
    'aiims.edu', 'pgimer.edu.in', 'kgmu.org', 'mamc.ac.in'
  ];
  
  const emailDomain = this.email.split('@')[1];
  return hospitalDomains.some(domain => emailDomain.includes(domain));
};

module.exports = mongoose.model('Hospital', hospitalSchema);