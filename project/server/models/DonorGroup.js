const mongoose = require('mongoose');

const donorGroupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type: { 
    type: String, 
    required: true, 
    enum: ['Family', 'Office', 'Community', 'Friends', 'NGO', 'Religious'] 
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt: { type: Date, default: Date.now },
    role: { 
      type: String, 
      enum: ['Admin', 'Moderator', 'Member'], 
      default: 'Member' 
    },
    isActive: { type: Boolean, default: true }
  }],
  isPrivate: { type: Boolean, default: false },
  inviteCode: { type: String, unique: true },
  totalDonations: { type: Number, default: 0 },
  groupPoints: { type: Number, default: 0 },
  achievements: [{
    title: { type: String },
    description: { type: String },
    earnedAt: { type: Date, default: Date.now },
    icon: { type: String }
  }],
  rules: [{ type: String }],
  location: {
    city: { type: String },
    state: { type: String }
  },
  groupImage: { type: String },
  activities: [{
    type: { 
      type: String, 
      enum: ['Member Joined', 'Donation Made', 'Camp Organized', 'Achievement Earned'] 
    },
    description: { type: String },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }],
  upcomingEvents: [{
    title: { type: String },
    description: { type: String },
    date: { type: Date },
    location: { type: String }
  }],
  isActive: { type: Boolean, default: true },
  maxMembers: { type: Number, default: 100 }
}, {
  timestamps: true
});

// Generate unique invite code
donorGroupSchema.pre('save', function(next) {
  if (!this.inviteCode) {
    this.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

// Add member to group
donorGroupSchema.methods.addMember = function(userId, role = 'Member') {
  const existingMember = this.members.find(member => 
    member.userId.toString() === userId.toString()
  );
  
  if (!existingMember && this.members.length < this.maxMembers) {
    this.members.push({ userId, role });
    
    // Add activity
    this.activities.push({
      type: 'Member Joined',
      description: 'New member joined the group',
      userId
    });
    
    return true;
  }
  return false;
};

// Remove member from group
donorGroupSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(member => 
    member.userId.toString() !== userId.toString()
  );
};

// Update group stats
donorGroupSchema.methods.updateStats = function() {
  // This would be called when a member makes a donation
  this.totalDonations += 1;
  this.groupPoints += 250; // Standard points per donation
  
  // Check for achievements
  if (this.totalDonations === 10 && !this.achievements.find(a => a.title === 'First 10 Donations')) {
    this.achievements.push({
      title: 'First 10 Donations',
      description: 'Group reached 10 total donations',
      icon: 'trophy'
    });
  }
};

module.exports = mongoose.model('DonorGroup', donorGroupSchema);