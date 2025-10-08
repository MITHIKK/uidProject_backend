const express = require('express');
const Booking = require('../models/Booking');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Create booking
router.post('/', authenticateToken, async (req, res) => {
  try {
    const bookingData = {
      ...req.body,
      student: req.user.role === 'student' ? req.user.id : req.body.student
    };

    const booking = new Booking(bookingData);
    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email');

    res.status(201).json({ 
      message: 'Booking created successfully', 
      booking: populatedBooking 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating booking', error: error.message });
  }
});

// Get user bookings
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'student') {
      query.student = req.user.id;
    } else if (req.user.role === 'instructor') {
      query.instructor = req.user.id;
    }

    const bookings = await Booking.find(query)
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings' });
  }
});

// Get all bookings (admin only)
router.get('/', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings' });
  }
});

// Update booking
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && 
        booking.student.toString() !== req.user.id && 
        booking.instructor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('student', 'firstName lastName email')
     .populate('instructor', 'firstName lastName email');

    res.json({ message: 'Booking updated successfully', booking: updatedBooking });
  } catch (error) {
    res.status(500).json({ message: 'Error updating booking', error: error.message });
  }
});

// Instructor confirms booking
router.post('/:id/confirm', authenticateToken, authorizeRoles('instructor'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.instructor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: 'confirmed' },
      { new: true }
    ).populate('student', 'firstName lastName email')
     .populate('instructor', 'firstName lastName email');

    res.json({ message: 'Booking confirmed successfully', booking: updatedBooking });
  } catch (error) {
    res.status(500).json({ message: 'Error confirming booking', error: error.message });
  }
});

// Instructor rejects booking
router.post('/:id/reject', authenticateToken, authorizeRoles('instructor'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.instructor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    ).populate('student', 'firstName lastName email')
     .populate('instructor', 'firstName lastName email');

    res.json({ message: 'Booking rejected', booking: updatedBooking });
  } catch (error) {
    res.status(500).json({ message: 'Error rejecting booking', error: error.message });
  }
});

// Auto-save booking draft
router.post('/:id/autosave', authenticateToken, async (req, res) => {
  try {
    const { draftData } = req.body;
    
    await Booking.findByIdAndUpdate(req.params.id, {
      draftData,
      lastSaved: new Date()
    });

    res.json({ message: 'Draft saved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error saving draft' });
  }
});

module.exports = router;
