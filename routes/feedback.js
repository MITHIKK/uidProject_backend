const express = require('express');
const Feedback = require('../models/Feedback');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Create feedback
router.post('/', authenticateToken, async (req, res) => {
  try {
    const feedback = new Feedback({
      ...req.body,
      submittedBy: req.user.id
    });

    await feedback.save();

    const populatedFeedback = await Feedback.findById(feedback._id)
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .populate('booking');

    res.status(201).json({ 
      message: 'Feedback submitted successfully', 
      feedback: populatedFeedback 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting feedback', error: error.message });
  }
});

// Get user feedback
router.get('/my-feedback', authenticateToken, async (req, res) => {
  try {
    let query = { submittedBy: req.user.id };

    const feedback = await Feedback.find(query)
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .populate('booking')
      .sort({ createdAt: -1 });

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching feedback' });
  }
});

// Get feedback for instructor
router.get('/instructor/:id', authenticateToken, async (req, res) => {
  try {
    const feedback = await Feedback.find({ 
      instructor: req.params.id,
      status: 'submitted'
    })
      .populate('student', 'firstName lastName')
      .populate('booking')
      .sort({ createdAt: -1 });

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching instructor feedback' });
  }
});

// Get all feedback (admin only)
router.get('/', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .populate('booking')
      .populate('submittedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching feedback' });
  }
});

// Update feedback
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && feedback.submittedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedFeedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('student', 'firstName lastName email')
     .populate('instructor', 'firstName lastName email')
     .populate('booking');

    res.json({ message: 'Feedback updated successfully', feedback: updatedFeedback });
  } catch (error) {
    res.status(500).json({ message: 'Error updating feedback', error: error.message });
  }
});

// Auto-save feedback draft
router.post('/:id/autosave', authenticateToken, async (req, res) => {
  try {
    const { draftData } = req.body;
    
    await Feedback.findByIdAndUpdate(req.params.id, {
      draftData,
      lastSaved: new Date()
    });

    res.json({ message: 'Draft saved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error saving draft' });
  }
});

module.exports = router;