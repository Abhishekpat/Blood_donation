const express = require('express');
const Hospital = require('../models/Hospital');
const { auth, hospitalAuth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all hospitals
router.get('/', async (req, res) => {
  try {
    const { city, state, hospitalType, verified, page = 1, limit = 20 } = req.query;
    
    let query = {};
    
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (state) query['location.state'] = new RegExp(state, 'i');
    if (hospitalType) query.hospitalType = hospitalType;
    if (verified !== undefined) query.isVerified = verified === 'true';

    const hospitals = await Hospital.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Hospital.countDocuments(query);

    res.json({
      hospitals,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get hospitals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get hospital profile
router.get('/profile/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id).select('-password');

    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    res.json(hospital);
  } catch (error) {
    console.error('Get hospital profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update hospital profile
router.put('/profile', hospitalAuth, async (req, res) => {
  try {
    const updates = req.body;
    
    // Don't allow updating sensitive fields
    delete updates.password;
    delete updates.email;
    delete updates.userType;
    delete updates.verificationStatus;
    delete updates.isVerified;
    delete updates.registrationNumber;

    const hospital = await Hospital.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      hospital
    });
  } catch (error) {
    console.error('Update hospital profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get hospital statistics
router.get('/stats', hospitalAuth, async (req, res) => {
  try {
    const EmergencyRequest = require('../models/EmergencyRequest');
    const DonationCamp = require('../models/DonationCamp');
    const ThankYouMessage = require('../models/ThankYouMessage');

    const [
      activeRequests,
      totalRequests,
      totalCamps,
      totalMessages
    ] = await Promise.all([
      EmergencyRequest.countDocuments({ hospitalId: req.user._id, status: 'Active' }),
      EmergencyRequest.countDocuments({ hospitalId: req.user._id }),
      DonationCamp.countDocuments({ organizerId: req.user._id }),
      ThankYouMessage.countDocuments({ hospitalId: req.user._id })
    ]);

    res.json({
      activeRequests,
      totalRequests,
      totalCamps,
      totalMessages,
      totalDonationsReceived: req.user.totalDonationsReceived || 0
    });
  } catch (error) {
    console.error('Get hospital stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify hospital (Admin only)
router.put('/:id/verify', adminAuth, async (req, res) => {
  try {
    const { verificationStatus, govtRegistryMatch, notes } = req.body;
    
    const hospital = await Hospital.findById(req.params.id);
    
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    hospital.verificationStatus = verificationStatus;
    hospital.govtRegistryMatch = govtRegistryMatch || false;
    hospital.isVerified = verificationStatus === 'Verified';
    
    if (notes) {
      hospital.verificationNotes = notes;
    }

    await hospital.save();

    res.json({
      message: 'Hospital verification status updated',
      hospital: {
        id: hospital._id,
        hospitalName: hospital.hospitalName,
        verificationStatus: hospital.verificationStatus,
        isVerified: hospital.isVerified
      }
    });
  } catch (error) {
    console.error('Verify hospital error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get unverified hospitals (Admin only)
router.get('/admin/unverified', adminAuth, async (req, res) => {
  try {
    const hospitals = await Hospital.find({ 
      verificationStatus: 'Pending' 
    })
    .select('-password')
    .sort({ createdAt: -1 });

    res.json(hospitals);
  } catch (error) {
    console.error('Get unverified hospitals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get nearby hospitals for donors
router.get('/nearby', auth, async (req, res) => {
  try {
    const { city, state, specialization } = req.query;
    
    let query = { 
      isVerified: true,
      verificationStatus: 'Verified'
    };
    
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (state) query['location.state'] = new RegExp(state, 'i');
    if (specialization) query.specializations = new RegExp(specialization, 'i');

    const hospitals = await Hospital.find(query)
      .select('hospitalName hospitalType location specializations contact')
      .sort({ hospitalName: 1 });

    res.json(hospitals);
  } catch (error) {
    console.error('Get nearby hospitals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;