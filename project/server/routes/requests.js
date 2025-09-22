const express = require('express');
const EmergencyRequest = require('../models/EmergencyRequest');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const { auth, hospitalAuth, donorAuth } = require('../middleware/auth');

const router = express.Router();

// Create emergency request (Hospital only) - Enhanced for your requirements
router.post('/', hospitalAuth, async (req, res) => {
  try {
    const {
      patientName, bloodGroup, unitsNeeded, urgency,
      contactPerson, contactNumber, alternateContact,
      description, medicalCondition, radiusKm = 5 // Default 5km as per requirements
    } = req.body;

    // Validate required fields
    if (!patientName || !bloodGroup || !unitsNeeded || !urgency || !contactPerson || !contactNumber || !description) {
      return res.status(400).json({ 
        message: 'All required fields must be provided' 
      });
    }

    // Set expiry based on urgency
    const expiresAt = new Date();
    if (urgency === 'Critical') {
      expiresAt.setHours(expiresAt.getHours() + 6);
    } else if (urgency === 'Urgent') {
      expiresAt.setHours(expiresAt.getHours() + 24);
    } else {
      expiresAt.setHours(expiresAt.getHours() + 72);
    }

    const request = new EmergencyRequest({
      patientName,
      bloodGroup,
      unitsNeeded: parseInt(unitsNeeded),
      urgency,
      hospital: req.user.hospitalName,
      hospitalId: req.user._id,
      location: req.user.location,
      contactPerson,
      contactNumber,
      alternateContact,
      description,
      medicalCondition,
      radiusKm: parseInt(radiusKm),
      expiresAt
    });

    // Calculate priority
    request.calculatePriority();
    await request.save();

    // Find nearby donors with matching blood group using geospatial query
    const nearbyDonors = await User.find({
      bloodGroup: bloodGroup,
      availabilityStatus: 'Available',
      userType: 'donor',
      isVerified: true,
      $and: [
        {
          lat: {
            $gte: req.user.lat - (radiusKm / 111), // Rough conversion: 1 degree ≈ 111 km
            $lte: req.user.lat + (radiusKm / 111)
          }
        },
        {
          lng: {
            $gte: req.user.lng - (radiusKm / (111 * Math.cos(req.user.lat * Math.PI / 180))),
            $lte: req.user.lng + (radiusKm / (111 * Math.cos(req.user.lat * Math.PI / 180)))
          }
        }
      ]
    }).limit(50);

    console.log(`Found ${nearbyDonors.length} eligible ${bloodGroup} donors within ${radiusKm}km for ${urgency} request ${request._id}`);

    res.status(201).json({
      message: 'Emergency request created successfully',
      request,
      nearbyDonors: nearbyDonors.map(donor => ({
        id: donor._id,
        name: donor.name,
        bloodGroup: donor.bloodGroup,
        contact: donor.contact,
        lat: donor.lat,
        lng: donor.lng,
        location: donor.location
      })),
      potentialDonors: nearbyDonors.length,
      searchRadius: radiusKm
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ 
      message: 'Server error during request creation',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get nearby donors (for map display)
router.get('/donors/nearby', hospitalAuth, async (req, res) => {
  try {
    const { lat, lng, radius = 5, bloodGroup } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const radiusKm = parseInt(radius);
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    let query = {
      userType: 'donor',
      availabilityStatus: 'Available',
      isVerified: true,
      $and: [
        {
          lat: {
            $gte: latitude - (radiusKm / 111),
            $lte: latitude + (radiusKm / 111)
          }
        },
        {
          lng: {
            $gte: longitude - (radiusKm / (111 * Math.cos(latitude * Math.PI / 180))),
            $lte: longitude + (radiusKm / (111 * Math.cos(latitude * Math.PI / 180)))
          }
        }
      ]
    };

    if (bloodGroup) {
      query.bloodGroup = bloodGroup;
    }

    const donors = await User.find(query)
      .select('name bloodGroup contact lat lng location availabilityStatus points')
      .limit(100);

    res.json({
      donors: donors.map(donor => ({
        id: donor._id,
        name: donor.name,
        bloodGroup: donor.bloodGroup,
        contact: donor.contact,
        lat: donor.lat,
        lng: donor.lng,
        location: donor.location,
        availabilityStatus: donor.availabilityStatus,
        points: donor.points
      })),
      total: donors.length,
      searchRadius: radiusKm,
      center: { lat: latitude, lng: longitude }
    });
  } catch (error) {
    console.error('Get nearby donors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Notify donors endpoint
router.post('/notify-donors', hospitalAuth, async (req, res) => {
  try {
    const { requestId, donorIds } = req.body;
    
    const request = await EmergencyRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // In a real app, you would send SMS/push notifications here
    // For now, we'll just log and return success
    console.log(`Notifying ${donorIds.length} donors about request ${requestId}`);
    console.log(`Request details: ${request.patientName} needs ${request.unitsNeeded} units of ${request.bloodGroup} blood`);
    
    // Update request with notification info
    const notificationsSent = donorIds.map(donorId => ({
      donorId,
      method: 'SMS',
      sentAt: new Date(),
      delivered: true
    }));
    
    request.notificationsSent = notificationsSent;
    await request.save();

    res.json({
      message: 'Donors notified successfully',
      notifiedCount: donorIds.length,
      requestId
    });
  } catch (error) {
    console.error('Notify donors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all emergency requests
router.get('/', auth, async (req, res) => {
  try {
    const { status, bloodGroup, urgency, city, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (status) query.status = status;
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (urgency) query.urgency = urgency;
    if (city) query['location.city'] = new RegExp(city, 'i');

    // For donors, show only active requests
    if (req.user.userType === 'donor') {
      query.status = 'Active';
    }

    const requests = await EmergencyRequest.find(query)
      .populate('hospitalId', 'hospitalName hospitalType location')
      .populate('respondedDonors.donorId', 'name bloodGroup location')
      .sort({ priority: -1, createdAt: -1 })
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
    console.error('Get requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get request by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const request = await EmergencyRequest.findById(req.params.id)
      .populate('hospitalId', 'hospitalName hospitalType location contact')
      .populate('respondedDonors.donorId', 'name bloodGroup location contact');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    console.error('Get request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create emergency request (Hospital only)
router.post('/', hospitalAuth, async (req, res) => {
  try {
    const {
      patientName, bloodGroup, unitsNeeded, urgency,
      contactPerson, contactNumber, alternateContact,
      description, medicalCondition, radiusKm = 10
    } = req.body;

    // Validate required fields
    if (!patientName || !bloodGroup || !unitsNeeded || !urgency || !contactPerson || !contactNumber || !description) {
      return res.status(400).json({ 
        message: 'All required fields must be provided' 
      });
    }

    // Adjust radius based on urgency
    let adjustedRadius = parseInt(radiusKm);
    if (urgency === 'Critical') {
      adjustedRadius = Math.min(adjustedRadius, 5); // Critical requests limited to 5km
    } else if (urgency === 'Urgent') {
      adjustedRadius = Math.min(adjustedRadius, 10); // Urgent requests limited to 10km
    }
    // Moderate requests can use any radius

    // Set expiry based on urgency
    const expiresAt = new Date();
    if (urgency === 'Critical') {
      expiresAt.setHours(expiresAt.getHours() + 6);
    } else if (urgency === 'Urgent') {
      expiresAt.setHours(expiresAt.getHours() + 24);
    } else {
      expiresAt.setHours(expiresAt.getHours() + 72);
    }

    const request = new EmergencyRequest({
      patientName,
      bloodGroup,
      unitsNeeded: parseInt(unitsNeeded),
      urgency,
      hospital: req.user.hospitalName,
      hospitalId: req.user._id,
      location: req.user.location,
      contactPerson,
      contactNumber,
      alternateContact,
      description,
      medicalCondition,
      radiusKm: adjustedRadius,
      expiresAt
    });

    // Calculate priority
    request.calculatePriority();
    await request.save();

    // Find nearby donors with matching blood group
    const nearbyDonors = await User.find({
      bloodGroup: bloodGroup,
      availabilityStatus: 'Available',
      'location.city': req.user.location.city, // Simplified location matching
      isVerified: true
    }).limit(100);

    // Filter donors by distance (simplified - in production use geospatial queries)
    // For now, we'll just use the city-based filtering as a proxy
    const eligibleDonors = nearbyDonors.filter(donor => {
      // In a real implementation, you would calculate actual distance
      // For demo purposes, we'll assume all donors in the same city are within range
      return true;
    });

    console.log(`Found ${eligibleDonors.length} eligible ${bloodGroup} donors within ${adjustedRadius}km for ${urgency} request ${request._id}`);

    res.status(201).json({
      message: 'Emergency request created successfully',
      request,
      potentialDonors: eligibleDonors.length,
      searchRadius: adjustedRadius
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ 
      message: 'Server error during request creation',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Respond to emergency request (Donor only)
router.post('/:id/respond', donorAuth, async (req, res) => {
  try {
    const { status = 'Interested', message } = req.body;
    
    const request = await EmergencyRequest.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'Active') {
      return res.status(400).json({ message: 'Request is no longer active' });
    }

    // Check if donor blood group matches
    if (req.user.bloodGroup !== request.bloodGroup) {
      return res.status(400).json({ message: 'Blood group does not match' });
    }

    // Check if already responded
    const existingResponse = request.respondedDonors.find(
      donor => donor.donorId.toString() === req.user._id.toString()
    );

    if (existingResponse) {
      existingResponse.status = status;
      existingResponse.message = message;
    } else {
      request.respondedDonors.push({
        donorId: req.user._id,
        status,
        message
      });
    }

    await request.save();

    res.json({
      message: 'Response recorded successfully',
      request
    });
  } catch (error) {
    console.error('Respond to request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update request status (Hospital only - own requests)
router.put('/:id/status', hospitalAuth, async (req, res) => {
  try {
    const { status, actualDonorsReceived, notes } = req.body;
    
    const request = await EmergencyRequest.findOne({
      _id: req.params.id,
      hospitalId: req.user._id
    });

    if (!request) {
      return res.status(404).json({ message: 'Request not found or unauthorized' });
    }

    request.status = status;
    if (actualDonorsReceived !== undefined) {
      request.actualDonorsReceived = actualDonorsReceived;
    }
    if (notes) {
      request.notes = notes;
    }
    if (status === 'Fulfilled') {
      request.fulfilledAt = new Date();
    }

    await request.save();

    res.json({
      message: 'Request status updated successfully',
      request
    });
  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get hospital's requests
router.get('/hospital/my-requests', hospitalAuth, async (req, res) => {
  try {
    const requests = await EmergencyRequest.find({ hospitalId: req.user._id })
      .populate('respondedDonors.donorId', 'name bloodGroup location contact')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('Get hospital requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get donor's responses
router.get('/donor/my-responses', donorAuth, async (req, res) => {
  try {
    const requests = await EmergencyRequest.find({
      'respondedDonors.donorId': req.user._id
    })
    .populate('hospitalId', 'hospitalName hospitalType location')
    .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('Get donor responses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;