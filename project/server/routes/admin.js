const express = require('express');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const EmergencyRequest = require('../models/EmergencyRequest');
const DonationCamp = require('../models/DonationCamp');
const ThankYouMessage = require('../models/ThankYouMessage');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all requests for admin dashboard
router.get('/requests', adminAuth, async (req, res) => {
  try {
    const { status, urgency, page = 1, limit = 20 } = req.query;
    
    let query = {};
    if (status) query.status = status;
    if (urgency) query.urgency = urgency;

    const requests = await EmergencyRequest.find(query)
      .populate('hospitalId', 'hospitalName hospitalType location contact')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await EmergencyRequest.countDocuments(query);

    res.json({
      requests,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get admin requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify hospital
router.post('/verify-hospital/:id', adminAuth, async (req, res) => {
  try {
    const { verified, notes } = req.body;
    
    const hospital = await Hospital.findById(req.params.id);
    
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    hospital.isVerified = verified;
    hospital.verificationStatus = verified ? 'Verified' : 'Rejected';
    if (notes) hospital.verificationNotes = notes;

    await hospital.save();

    res.json({
      message: `Hospital ${verified ? 'verified' : 'rejected'} successfully`,
      hospital: {
        id: hospital._id,
        hospitalName: hospital.hospitalName,
        isVerified: hospital.isVerified,
        verificationStatus: hospital.verificationStatus
      }
    });
  } catch (error) {
    console.error('Verify hospital error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Block/flag fake requests
router.post('/flag-request/:id', adminAuth, async (req, res) => {
  try {
    const { flagged, reason } = req.body;
    
    const request = await EmergencyRequest.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.flagged = flagged;
    request.flagReason = reason;
    if (flagged) {
      request.status = 'Cancelled';
    }

    await request.save();

    res.json({
      message: `Request ${flagged ? 'flagged' : 'unflagged'} successfully`,
      request: {
        id: request._id,
        patientName: request.patientName,
        flagged: request.flagged,
        status: request.status
      }
    });
  } catch (error) {
    console.error('Flag request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard analytics
router.get('/analytics', adminAuth, async (req, res) => {
  try {
    const [
      totalDonors,
      activeDonors,
      totalHospitals,
      verifiedHospitals,
      totalRequests,
      activeRequests,
      totalCamps,
      upcomingCamps,
      totalMessages,
      unmoderatedMessages
    ] = await Promise.all([
      User.countDocuments({ userType: 'donor' }),
      User.countDocuments({ userType: 'donor', availabilityStatus: 'Available' }),
      Hospital.countDocuments(),
      Hospital.countDocuments({ isVerified: true }),
      EmergencyRequest.countDocuments(),
      EmergencyRequest.countDocuments({ status: 'Active' }),
      DonationCamp.countDocuments(),
      DonationCamp.countDocuments({ status: 'Upcoming' }),
      ThankYouMessage.countDocuments(),
      ThankYouMessage.countDocuments({ isModerated: false })
    ]);

    // Calculate total donations and points
    const donorStats = await User.aggregate([
      { $match: { userType: 'donor' } },
      {
        $group: {
          _id: null,
          totalDonations: { $sum: { $size: '$donationHistory' } },
          totalPoints: { $sum: '$points' }
        }
      }
    ]);

    const stats = donorStats[0] || { totalDonations: 0, totalPoints: 0 };

    res.json({
      totalDonors,
      activeDonors,
      totalHospitals,
      verifiedHospitals,
      totalDonations: stats.totalDonations,
      ongoingRequests: activeRequests,
      upcomingCamps,
      totalPoints: stats.totalPoints,
      totalRequests,
      totalCamps,
      totalMessages,
      unmoderatedMessages
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get recent activity
router.get('/activity', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Get recent registrations, requests, camps, etc.
    const [recentDonors, recentHospitals, recentRequests, recentCamps] = await Promise.all([
      User.find({ userType: 'donor' })
        .select('name email location createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
      Hospital.find()
        .select('hospitalName email verificationStatus createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
      EmergencyRequest.find()
        .select('patientName bloodGroup urgency hospital createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
      DonationCamp.find()
        .select('title organizer date status createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    // Combine and format activities
    const activities = [];

    recentDonors.forEach(donor => {
      activities.push({
        type: 'donor_registration',
        message: `New donor registered: ${donor.name}`,
        timestamp: donor.createdAt,
        data: donor
      });
    });

    recentHospitals.forEach(hospital => {
      activities.push({
        type: 'hospital_registration',
        message: `New hospital registered: ${hospital.hospitalName}`,
        timestamp: hospital.createdAt,
        data: hospital
      });
    });

    recentRequests.forEach(request => {
      activities.push({
        type: 'emergency_request',
        message: `Emergency request for ${request.bloodGroup} blood`,
        timestamp: request.createdAt,
        data: request
      });
    });

    recentCamps.forEach(camp => {
      activities.push({
        type: 'donation_camp',
        message: `New donation camp: ${camp.title}`,
        timestamp: camp.createdAt,
        data: camp
      });
    });

    // Sort by timestamp
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      activities: activities.slice(0, limit),
      total: activities.length
    });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get users for verification
router.get('/users/verification', adminAuth, async (req, res) => {
  try {
    const { userType, verified, page = 1, limit = 20 } = req.query;
    
    let query = {};
    if (userType) query.userType = userType;
    if (verified !== undefined) query.isVerified = verified === 'true';

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get users for verification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify user
router.put('/users/:id/verify', adminAuth, async (req, res) => {
  try {
    const { isVerified, notes } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isVerified = isVerified;
    if (notes) user.verificationNotes = notes;

    await user.save();

    res.json({
      message: 'User verification status updated',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('Verify user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get suspicious activities
router.get('/monitoring/suspicious', adminAuth, async (req, res) => {
  try {
    // Find users with multiple accounts (same contact number)
    const duplicateContacts = await User.aggregate([
      { $match: { userType: 'donor' } },
      { $group: { _id: '$contact', count: { $sum: 1 }, users: { $push: '$$ROOT' } } },
      { $match: { count: { $gt: 1 } } }
    ]);

    // Find hospitals with suspicious registration patterns
    const suspiciousHospitals = await Hospital.find({
      $or: [
        { govtRegistryMatch: false },
        { verificationStatus: 'Rejected' }
      ]
    }).select('hospitalName email registrationNumber verificationStatus');

    // Find requests with no responses
    const unrespondedRequests = await EmergencyRequest.find({
      status: 'Active',
      respondedDonors: { $size: 0 },
      createdAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Older than 24 hours
    }).populate('hospitalId', 'hospitalName');

    res.json({
      duplicateContacts: duplicateContacts.length,
      suspiciousHospitals: suspiciousHospitals.length,
      unrespondedRequests: unrespondedRequests.length,
      details: {
        duplicateContacts,
        suspiciousHospitals,
        unrespondedRequests
      }
    });
  } catch (error) {
    console.error('Get suspicious activities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get content moderation queue
router.get('/moderation/queue', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const messages = await ThankYouMessage.find({ isModerated: false })
      .populate('donorId', 'name bloodGroup')
      .populate('hospitalId', 'hospitalName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ThankYouMessage.countDocuments({ isModerated: false });

    res.json({
      messages,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get moderation queue error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Moderate content
router.put('/moderation/:id', adminAuth, async (req, res) => {
  try {
    const { approved, reason } = req.body;
    
    const message = await ThankYouMessage.findById(req.params.id);
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    message.isModerated = true;
    message.isPublic = approved;
    message.moderatedBy = req.user._id;
    message.moderatedAt = new Date();
    if (reason) message.moderationNotes = reason;

    await message.save();

    res.json({
      message: 'Content moderated successfully',
      approved
    });
  } catch (error) {
    console.error('Moderate content error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get system statistics
router.get('/stats/system', adminAuth, async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    let dateFilter = new Date();
    if (period === '7d') {
      dateFilter.setDate(dateFilter.getDate() - 7);
    } else if (period === '30d') {
      dateFilter.setDate(dateFilter.getDate() - 30);
    } else if (period === '90d') {
      dateFilter.setDate(dateFilter.getDate() - 90);
    }

    const [
      newDonors,
      newHospitals,
      newRequests,
      newCamps,
      donationStats
    ] = await Promise.all([
      User.countDocuments({ 
        userType: 'donor', 
        createdAt: { $gte: dateFilter } 
      }),
      Hospital.countDocuments({ 
        createdAt: { $gte: dateFilter } 
      }),
      EmergencyRequest.countDocuments({ 
        createdAt: { $gte: dateFilter } 
      }),
      DonationCamp.countDocuments({ 
        createdAt: { $gte: dateFilter } 
      }),
      User.aggregate([
        { $match: { userType: 'donor' } },
        { $unwind: '$donationHistory' },
        { $match: { 'donationHistory.date': { $gte: dateFilter } } },
        { $group: { _id: null, totalDonations: { $sum: 1 } } }
      ])
    ]);

    const totalDonations = donationStats[0]?.totalDonations || 0;

    res.json({
      period,
      newDonors,
      newHospitals,
      newRequests,
      newCamps,
      totalDonations
    });
  } catch (error) {
    console.error('Get system stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;