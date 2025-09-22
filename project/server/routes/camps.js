const express = require('express');
const DonationCamp = require('../models/DonationCamp');
const { auth, hospitalAuth, donorAuth } = require('../middleware/auth');

const router = express.Router();

// Get all camps
router.get('/', async (req, res) => {
  try {
    const { status, city, bloodGroup, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (status) query.status = status;
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (bloodGroup) query.bloodGroupsNeeded = bloodGroup;

    const camps = await DonationCamp.find(query)
      .populate('organizerId', 'hospitalName hospitalType')
      .sort({ date: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await DonationCamp.countDocuments(query);

    res.json({
      camps,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get camps error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get camp by ID
router.get('/:id', async (req, res) => {
  try {
    const camp = await DonationCamp.findById(req.params.id)
      .populate('organizerId', 'hospitalName hospitalType location contact')
      .populate('registeredDonors.donorId', 'name bloodGroup location');

    if (!camp) {
      return res.status(404).json({ message: 'Camp not found' });
    }

    res.json(camp);
  } catch (error) {
    console.error('Get camp error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new camp (Hospital only)
router.post('/', hospitalAuth, async (req, res) => {
  try {
    const {
      title, description, date, startTime, endTime,
      address, city, state, pincode, lat, lng,
      targetDonors, requirements, contactPerson, contactNumber,
      bloodGroupsNeeded, facilities
    } = req.body;

    const camp = new DonationCamp({
      title,
      description,
      organizer: req.user.hospitalName,
      organizerId: req.user._id,
      date: new Date(date),
      startTime,
      endTime,
      location: {
        address,
        city,
        state,
        pincode,
        coordinates: { lat, lng }
      },
      targetDonors,
      requirements: Array.isArray(requirements) ? requirements : [],
      contactPerson,
      contactNumber,
      bloodGroupsNeeded: Array.isArray(bloodGroupsNeeded) ? bloodGroupsNeeded : [],
      facilities: Array.isArray(facilities) ? facilities : []
    });

    await camp.save();

    res.status(201).json({
      message: 'Camp created successfully',
      camp
    });
  } catch (error) {
    console.error('Create camp error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Register for camp (Donor only)
router.post('/:id/register', donorAuth, async (req, res) => {
  try {
    const camp = await DonationCamp.findById(req.params.id);
    
    if (!camp) {
      return res.status(404).json({ message: 'Camp not found' });
    }

    if (!camp.isRegistrationOpen()) {
      return res.status(400).json({ message: 'Registration is closed for this camp' });
    }

    // Check if already registered
    const alreadyRegistered = camp.registeredDonors.some(
      donor => donor.donorId.toString() === req.user._id.toString()
    );

    if (alreadyRegistered) {
      return res.status(400).json({ message: 'Already registered for this camp' });
    }

    camp.registeredDonors.push({
      donorId: req.user._id
    });

    await camp.save();

    res.json({
      message: 'Successfully registered for the camp',
      camp
    });
  } catch (error) {
    console.error('Register camp error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Unregister from camp (Donor only)
router.delete('/:id/register', donorAuth, async (req, res) => {
  try {
    const camp = await DonationCamp.findById(req.params.id);
    
    if (!camp) {
      return res.status(404).json({ message: 'Camp not found' });
    }

    camp.registeredDonors = camp.registeredDonors.filter(
      donor => donor.donorId.toString() !== req.user._id.toString()
    );

    await camp.save();

    res.json({
      message: 'Successfully unregistered from the camp',
      camp
    });
  } catch (error) {
    console.error('Unregister camp error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update camp (Hospital only - own camps)
router.put('/:id', hospitalAuth, async (req, res) => {
  try {
    const camp = await DonationCamp.findOne({
      _id: req.params.id,
      organizerId: req.user._id
    });

    if (!camp) {
      return res.status(404).json({ message: 'Camp not found or unauthorized' });
    }

    Object.assign(camp, req.body);
    await camp.save();

    res.json({
      message: 'Camp updated successfully',
      camp
    });
  } catch (error) {
    console.error('Update camp error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete camp (Hospital only - own camps)
router.delete('/:id', hospitalAuth, async (req, res) => {
  try {
    const camp = await DonationCamp.findOneAndDelete({
      _id: req.params.id,
      organizerId: req.user._id
    });

    if (!camp) {
      return res.status(404).json({ message: 'Camp not found or unauthorized' });
    }

    res.json({ message: 'Camp deleted successfully' });
  } catch (error) {
    console.error('Delete camp error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;