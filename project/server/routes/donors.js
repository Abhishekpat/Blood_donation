const express = require('express');
const User = require('../models/User');
const { auth, donorAuth, hospitalAuth } = require('../middleware/auth');

const router = express.Router();

// Get nearby donors (Hospital only)
router.get('/nearby', hospitalAuth, async (req, res) => {
  try {
    const { bloodGroup, radiusKm = 10, page = 1, limit = 20, city } = req.query;
    
    let query = {
      userType: 'donor',
      availabilityStatus: 'Available',
      isVerified: true
    };
    
    if (bloodGroup) {
      query.bloodGroup = bloodGroup;
    }
    
    // Simplified location matching - in production, use geospatial queries
    if (city) {
      query['location.city'] = city;
    } else if (req.user.location && req.user.location.city) {
      query['location.city'] = req.user.location.city;
    }

    const donors = await User.find(query)
      .select('name bloodGroup location contact availabilityStatus points rank')
      .sort({ points: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      donors,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get nearby donors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get donor profile
router.get('/profile/:id', auth, async (req, res) => {
  try {
    const donor = await User.findOne({
      _id: req.params.id,
      userType: 'donor'
    }).select('-password');

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    res.json(donor);
  } catch (error) {
    console.error('Get donor profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update donor profile
router.put('/profile', donorAuth, async (req, res) => {
  try {
    const updates = req.body;
    
    // Don't allow updating sensitive fields
    delete updates.password;
    delete updates.email;
    delete updates.userType;
    delete updates.points;
    delete updates.badges;
    delete updates.donationHistory;

    const donor = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      donor
    });
  } catch (error) {
    console.error('Update donor profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update availability status
router.put('/availability', donorAuth, async (req, res) => {
  try {
    const { availabilityStatus } = req.body;
    
    if (!['Available', 'Not Available'].includes(availabilityStatus)) {
      return res.status(400).json({ message: 'Invalid availability status' });
    }

    const donor = await User.findById(req.user._id);
    
    // Check if donor can be available (3 months rule)
    if (availabilityStatus === 'Available' && !donor.canDonate()) {
      return res.status(400).json({ 
        message: 'Cannot set as available. Must wait 3 months after last donation.' 
      });
    }

    donor.availabilityStatus = availabilityStatus;
    await donor.save();

    res.json({
      message: 'Availability status updated successfully',
      availabilityStatus: donor.availabilityStatus
    });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { city, state, page = 1, limit = 50 } = req.query;
    
    let query = { userType: 'donor' };
    
    if (city) query['location.city'] = city;
    if (state) query['location.state'] = state;

    const donors = await User.find(query)
      .select('name bloodGroup location points rank donationHistory')
      .sort({ points: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    // Add rank position
    const leaderboard = donors.map((donor, index) => ({
      ...donor.toObject(),
      position: (page - 1) * limit + index + 1
    }));

    res.json({
      leaderboard,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify donation (Hospital only)
router.post('/:id/verify-donation', hospitalAuth, async (req, res) => {
  try {
    const { unitsContributed = 1, campaign } = req.body;
    
    const donor = await User.findOne({
      _id: req.params.id,
      userType: 'donor'
    });

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    // Add donation record
    const donationRecord = {
      date: new Date(),
      hospital: req.user.hospitalName,
      hospitalId: req.user._id,
      bloodGroup: donor.bloodGroup,
      unitsContributed,
      pointsEarned: unitsContributed * 250,
      campaign,
      verified: true
    };

    donor.donationHistory.push(donationRecord);
    donor.points += donationRecord.pointsEarned;
    donor.lastDonationDate = new Date();
    donor.availabilityStatus = 'Recently Donated';

    // Update rank
    donor.updateRank();

    // Award badges
    const totalDonations = donor.donationHistory.length;
    if (totalDonations === 1 && !donor.badges.find(b => b.name === 'First Donation')) {
      donor.badges.push({
        name: 'First Donation',
        description: 'Completed your first blood donation',
        icon: 'award',
        color: 'bg-yellow-500',
        requirements: '1 donation'
      });
    }
    
    if (totalDonations === 5 && !donor.badges.find(b => b.name === 'Life Saver')) {
      donor.badges.push({
        name: 'Life Saver',
        description: 'Saved 5 lives through donations',
        icon: 'heart',
        color: 'bg-red-500',
        requirements: '5 donations'
      });
    }

    await donor.save();

    res.json({
      message: 'Donation verified successfully',
      donor: {
        id: donor._id,
        name: donor.name,
        points: donor.points,
        rank: donor.rank,
        totalDonations: donor.donationHistory.length,
        lastDonation: donor.lastDonationDate
      }
    });
  } catch (error) {
    console.error('Verify donation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get donation history
router.get('/donations/history', donorAuth, async (req, res) => {
  try {
    const donor = await User.findById(req.user._id)
      .populate('donationHistory.hospitalId', 'hospitalName hospitalType location');

    res.json({
      donationHistory: donor.donationHistory,
      totalDonations: donor.donationHistory.length,
      totalPoints: donor.points,
      rank: donor.rank
    });
  } catch (error) {
    console.error('Get donation history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;