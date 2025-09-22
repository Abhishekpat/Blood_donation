const express = require('express');
const ThankYouMessage = require('../models/ThankYouMessage');
const { auth, donorAuth, hospitalAuth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all thank you messages (public only for non-donors)
router.get('/', async (req, res) => {
  try {
    const { donorId, hospital, messageType, page = 1, limit = 10 } = req.query;
    
    let query = { isPublic: true, isModerated: true };
    
    if (donorId) query.donorId = donorId;
    if (hospital) query.hospital = new RegExp(hospital, 'i');
    if (messageType) query.messageType = messageType;

    const messages = await ThankYouMessage.find(query)
      .populate('donorId', 'name bloodGroup location')
      .populate('hospitalId', 'hospitalName hospitalType')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ThankYouMessage.countDocuments(query);

    res.json({
      messages,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get thank you messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get message by ID
router.get('/:id', async (req, res) => {
  try {
    const message = await ThankYouMessage.findById(req.params.id)
      .populate('donorId', 'name bloodGroup location')
      .populate('hospitalId', 'hospitalName hospitalType location');

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (!message.isPublic && !message.isModerated) {
      return res.status(403).json({ message: 'Message not available' });
    }

    res.json(message);
  } catch (error) {
    console.error('Get message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create thank you message (Hospital only)
router.post('/', hospitalAuth, async (req, res) => {
  try {
    const {
      donorId, patientName, patientAge, message, messageType = 'text',
      mediaUrl, donationDate, bloodGroup, relationship = 'Patient',
      isAnonymous = false, tags = []
    } = req.body;

    const thankYouMessage = new ThankYouMessage({
      donorId,
      patientName,
      patientAge,
      message,
      messageType,
      mediaUrl,
      hospital: req.user.hospitalName,
      hospitalId: req.user._id,
      donationDate: new Date(donationDate),
      bloodGroup,
      relationship,
      isAnonymous,
      tags: Array.isArray(tags) ? tags : []
    });

    await thankYouMessage.save();

    const populatedMessage = await ThankYouMessage.findById(thankYouMessage._id)
      .populate('donorId', 'name bloodGroup location')
      .populate('hospitalId', 'hospitalName hospitalType');

    res.status(201).json({
      message: 'Thank you message created successfully',
      thankYouMessage: populatedMessage
    });
  } catch (error) {
    console.error('Create thank you message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Like/Unlike message
router.post('/:id/like', auth, async (req, res) => {
  try {
    const message = await ThankYouMessage.findById(req.params.id);
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const hasLiked = message.likes.includes(req.user._id);
    
    if (hasLiked) {
      message.removeLike(req.user._id);
    } else {
      message.addLike(req.user._id);
    }

    await message.save();

    res.json({
      message: hasLiked ? 'Like removed' : 'Message liked',
      likes: message.likes.length,
      hasLiked: !hasLiked
    });
  } catch (error) {
    console.error('Like message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Report message
router.post('/:id/report', auth, async (req, res) => {
  try {
    const { reason, description } = req.body;
    
    const message = await ThankYouMessage.findById(req.params.id);
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    message.reportMessage(req.user._id, reason, description);
    await message.save();

    res.json({
      message: 'Message reported successfully'
    });
  } catch (error) {
    console.error('Report message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get donor's received messages
router.get('/donor/received', donorAuth, async (req, res) => {
  try {
    const messages = await ThankYouMessage.find({ donorId: req.user._id })
      .populate('hospitalId', 'hospitalName hospitalType location')
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error('Get donor messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get hospital's sent messages
router.get('/hospital/sent', hospitalAuth, async (req, res) => {
  try {
    const messages = await ThankYouMessage.find({ hospitalId: req.user._id })
      .populate('donorId', 'name bloodGroup location')
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error('Get hospital messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Moderate message (Admin only)
router.put('/:id/moderate', adminAuth, async (req, res) => {
  try {
    const { isModerated, moderationNotes, isPublic } = req.body;
    
    const message = await ThankYouMessage.findById(req.params.id);
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    message.isModerated = isModerated;
    message.moderatedBy = req.user._id;
    message.moderatedAt = new Date();
    if (moderationNotes) message.moderationNotes = moderationNotes;
    if (isPublic !== undefined) message.isPublic = isPublic;

    await message.save();

    res.json({
      message: 'Message moderated successfully',
      thankYouMessage: message
    });
  } catch (error) {
    console.error('Moderate message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get unmoderated messages (Admin only)
router.get('/admin/unmoderated', adminAuth, async (req, res) => {
  try {
    const messages = await ThankYouMessage.find({ isModerated: false })
      .populate('donorId', 'name bloodGroup location')
      .populate('hospitalId', 'hospitalName hospitalType')
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error('Get unmoderated messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;