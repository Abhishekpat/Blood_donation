const express = require('express');
const DonorGroup = require('../models/DonorGroup');
const { auth, donorAuth } = require('../middleware/auth');

const router = express.Router();

// Get all groups (public groups + user's private groups)
router.get('/', auth, async (req, res) => {
  try {
    const { type, city, page = 1, limit = 10 } = req.query;
    
    let query = {
      $or: [
        { isPrivate: false },
        { 'members.userId': req.user._id }
      ]
    };
    
    if (type) query.type = type;
    if (city) query['location.city'] = new RegExp(city, 'i');

    const groups = await DonorGroup.find(query)
      .populate('createdBy', 'name bloodGroup location')
      .populate('members.userId', 'name bloodGroup location')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await DonorGroup.countDocuments(query);

    res.json({
      groups,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get group by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const group = await DonorGroup.findById(req.params.id)
      .populate('createdBy', 'name bloodGroup location')
      .populate('members.userId', 'name bloodGroup location donationHistory')
      .populate('activities.userId', 'name');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user has access to private group
    if (group.isPrivate) {
      const isMember = group.members.some(
        member => member.userId._id.toString() === req.user._id.toString()
      );
      if (!isMember && group.createdBy._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied to private group' });
      }
    }

    res.json(group);
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new group (Donor only)
router.post('/', donorAuth, async (req, res) => {
  try {
    const {
      name, description, type, isPrivate = false,
      rules, city, state, maxMembers = 100
    } = req.body;

    const group = new DonorGroup({
      name,
      description,
      type,
      createdBy: req.user._id,
      isPrivate,
      rules: Array.isArray(rules) ? rules : [],
      location: { city, state },
      maxMembers
    });

    // Add creator as admin member
    group.members.push({
      userId: req.user._id,
      role: 'Admin'
    });

    await group.save();

    const populatedGroup = await DonorGroup.findById(group._id)
      .populate('createdBy', 'name bloodGroup location')
      .populate('members.userId', 'name bloodGroup location');

    res.status(201).json({
      message: 'Group created successfully',
      group: populatedGroup
    });
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Join group
router.post('/:id/join', donorAuth, async (req, res) => {
  try {
    const { inviteCode } = req.body;
    
    const group = await DonorGroup.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.isActive) {
      return res.status(400).json({ message: 'Group is not active' });
    }

    // Check invite code for private groups
    if (group.isPrivate && group.inviteCode !== inviteCode) {
      return res.status(400).json({ message: 'Invalid invite code' });
    }

    const success = group.addMember(req.user._id);
    
    if (!success) {
      return res.status(400).json({ 
        message: 'Already a member or group is full' 
      });
    }

    await group.save();

    res.json({
      message: 'Successfully joined the group',
      group
    });
  } catch (error) {
    console.error('Join group error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Leave group
router.post('/:id/leave', donorAuth, async (req, res) => {
  try {
    const group = await DonorGroup.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user is the creator
    if (group.createdBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ 
        message: 'Group creator cannot leave. Transfer ownership or delete the group.' 
      });
    }

    group.removeMember(req.user._id);
    await group.save();

    res.json({
      message: 'Successfully left the group'
    });
  } catch (error) {
    console.error('Leave group error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update group (Admin/Moderator only)
router.put('/:id', donorAuth, async (req, res) => {
  try {
    const group = await DonorGroup.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user is admin or moderator
    const member = group.members.find(
      m => m.userId.toString() === req.user._id.toString()
    );
    
    if (!member || !['Admin', 'Moderator'].includes(member.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    Object.assign(group, req.body);
    await group.save();

    res.json({
      message: 'Group updated successfully',
      group
    });
  } catch (error) {
    console.error('Update group error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete group (Creator only)
router.delete('/:id', donorAuth, async (req, res) => {
  try {
    const group = await DonorGroup.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!group) {
      return res.status(404).json({ message: 'Group not found or unauthorized' });
    }

    await DonorGroup.findByIdAndDelete(req.params.id);

    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Delete group error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's groups
router.get('/user/my-groups', donorAuth, async (req, res) => {
  try {
    const groups = await DonorGroup.find({
      'members.userId': req.user._id
    })
    .populate('createdBy', 'name bloodGroup location')
    .populate('members.userId', 'name bloodGroup location')
    .sort({ createdAt: -1 });

    res.json(groups);
  } catch (error) {
    console.error('Get user groups error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;