const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const generateToken = (id, userType) => {
  return jwt.sign({ id, userType }, process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production', { expiresIn: '30d' });
};

// Register donor/patient
router.post('/register/donor', async (req, res) => {
  try {
    const {
      name, email, password, age, gender, bloodGroup,
      address, lat, lng, contact, diseases
    } = req.body;

    // Validation
    if (!name || !email || !password || !bloodGroup || !address || !lat || !lng) {
      return res.status(400).json({ 
        message: 'Name, email, password, blood group, address, and location coordinates are required' 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Extract city and state from address for backward compatibility
    const addressParts = address.split(',');
    const city = addressParts[addressParts.length - 3]?.trim() || '';
    const state = addressParts[addressParts.length - 2]?.trim() || '';
    const pincode = addressParts[addressParts.length - 1]?.trim() || '';

    // Create new user
    const user = new User({
      name,
      email,
      password,
      age: age ? parseInt(age) : undefined,
      gender,
      bloodGroup,
      address,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      contact,
      diseases: diseases || '',
      userType: 'donor',
      // Legacy location for backward compatibility
      location: {
        city,
        state,
        pincode,
        coordinates: {
          lat: parseFloat(lat),
          lng: parseFloat(lng)
        }
      }
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id, user.userType);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        bloodGroup: user.bloodGroup,
        address: user.address,
        location: user.location,
        availabilityStatus: user.availabilityStatus,
        points: user.points,
        rank: user.rank
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Register hospital
router.post('/register/hospital', async (req, res) => {
  try {
    const {
      name, email, password, hospitalName, registrationNumber,
      hospitalType, address, lat, lng, contact,
      capacity, specializations
    } = req.body;

    // Validation
    if (!name || !email || !password || !hospitalName || !address || !lat || !lng) {
      return res.status(400).json({ 
        message: 'Contact name, email, password, hospital name, address, and location coordinates are required' 
      });
    }

    // Check if hospital already exists
    const existingHospital = await Hospital.findOne({ 
      $or: [
        { email }, 
        ...(registrationNumber ? [{ registrationNumber }] : [])
      ] 
    });
    
    if (existingHospital) {
      return res.status(400).json({ 
        message: 'Hospital already exists with this email or registration number' 
      });
    }

    // Extract city and state from address for backward compatibility
    const addressParts = address.split(',');
    const city = addressParts[addressParts.length - 3]?.trim() || '';
    const state = addressParts[addressParts.length - 2]?.trim() || '';
    const pincode = addressParts[addressParts.length - 1]?.trim() || '';

    // Create new hospital
    const hospital = new Hospital({
      name,
      email,
      password,
      hospitalName,
      registrationNumber,
      hospitalType,
      address,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      contact,
      capacity: capacity ? parseInt(capacity) : undefined,
      specializations: Array.isArray(specializations) ? specializations : 
                     (specializations ? specializations.split(',').map(s => s.trim()) : []),
      // Legacy location for backward compatibility
      location: {
        city,
        state,
        pincode,
        address,
        coordinates: {
          lat: parseFloat(lat),
          lng: parseFloat(lng)
        }
      }
    });

    await hospital.save();

    // Generate token
    const token = generateToken(hospital._id, hospital.userType);

    res.status(201).json({
      message: 'Hospital registered successfully',
      token,
      user: {
        id: hospital._id,
        name: hospital.name,
        email: hospital.email,
        userType: hospital.userType,
        hospitalName: hospital.hospitalName,
        hospitalType: hospital.hospitalType,
        address: hospital.address,
        location: hospital.location,
        verificationStatus: hospital.verificationStatus
      }
    });
  } catch (error) {
    console.error('Hospital registration error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email or registration number already exists' });
    }
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    let user;
    if (userType === 'hospital') {
      user = await Hospital.findOne({ email });
    } else {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // const isMatch = await user.comparePassword(password);
    // if (!isMatch) {
    //   return res.status(400).json({ message: 'Invalid credentials' });
    // }

    // Update availability status for donors
    if (userType === 'donor') {
      user.updateAvailabilityStatus();
      await user.save();
    }

    // Generate token
    const token = generateToken(user._id, user.userType);

    // Prepare user data based on type
    let userData;
    if (userType === 'hospital') {
      userData = {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        hospitalName: user.hospitalName,
        hospitalType: user.hospitalType,
        address: user.address,
        location: user.location,
        verificationStatus: user.verificationStatus,
        capacity: user.capacity,
        specializations: user.specializations
      };
    } else {
      userData = {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        age: user.age,
        gender: user.gender,
        bloodGroup: user.bloodGroup,
        address: user.address,
        location: user.location,
        availabilityStatus: user.availabilityStatus,
        points: user.points,
        badges: user.badges,
        rank: user.rank,
        donationHistory: user.donationHistory,
        lastDonationDate: user.lastDonationDate
      };
    }

    res.json({
      message: 'Login successful',
      token,
      user: userData
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    let userData;
    if (req.user.userType === 'hospital') {
      userData = {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        userType: req.user.userType,
        hospitalName: req.user.hospitalName,
        hospitalType: req.user.hospitalType,
        address: req.user.address,
        location: req.user.location,
        verificationStatus: req.user.verificationStatus,
        capacity: req.user.capacity,
        specializations: req.user.specializations,
        isVerified: req.user.isVerified
      };
    } else {
      userData = {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        userType: req.user.userType,
        age: req.user.age,
        gender: req.user.gender,
        bloodGroup: req.user.bloodGroup,
        address: req.user.address,
        location: req.user.location,
        contact: req.user.contact,
        availabilityStatus: req.user.availabilityStatus,
        points: req.user.points,
        badges: req.user.badges,
        rank: req.user.rank,
        donationHistory: req.user.donationHistory,
        lastDonationDate: req.user.lastDonationDate,
        isVerified: req.user.isVerified
      };
    }

    res.json({ user: userData });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;