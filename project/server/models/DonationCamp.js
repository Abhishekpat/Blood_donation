const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  }
});

const donationCampSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  organizer: { type: String, required: true },
  organizerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  location: { type: locationSchema, required: true },
  targetDonors: { type: Number, required: true, min: 1 },
  registeredDonors: [{ 
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registeredAt: { type: Date, default: Date.now },
    attended: { type: Boolean, default: false },
    donated: { type: Boolean, default: false }
  }],
  status: { 
    type: String, 
    required: true, 
    enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'], 
    default: 'Upcoming' 
  },
  requirements: [{ type: String }],
  image: { type: String },
  contactPerson: { type: String, required: true },
  contactNumber: { type: String, required: true },
  bloodGroupsNeeded: [{ 
    type: String, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] 
  }],
  facilities: [{ type: String }],
  refreshments: { type: Boolean, default: true },
  certificateProvided: { type: Boolean, default: true },
  transportationProvided: { type: Boolean, default: false },
  actualDonors: { type: Number, default: 0 },
  totalBloodCollected: { type: Number, default: 0 },
  feedback: [{
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Update status based on date
donationCampSchema.methods.updateStatus = function() {
  const now = new Date();
  const campDate = new Date(this.date);
  const campEndTime = new Date(`${this.date.toDateString()} ${this.endTime}`);
  
  if (now < campDate) {
    this.status = 'Upcoming';
  } else if (now >= campDate && now <= campEndTime) {
    this.status = 'Ongoing';
  } else {
    this.status = 'Completed';
  }
};

// Check if registration is open
donationCampSchema.methods.isRegistrationOpen = function() {
  const now = new Date();
  const campDate = new Date(this.date);
  
  return now < campDate && this.registeredDonors.length < this.targetDonors && this.status !== 'Cancelled';
};

module.exports = mongoose.model('DonationCamp', donationCampSchema);