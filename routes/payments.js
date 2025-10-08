const express = require('express');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Create payment
router.post('/', authenticateToken, async (req, res) => {
  try {
    const payment = new Payment({
      ...req.body,
      student: req.user.role === 'student' ? req.user.id : req.body.student,
      transactionId: 'TXN-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9)
    });

    await payment.save();

    // Update booking payment status
    if (req.body.booking) {
      await Booking.findByIdAndUpdate(req.body.booking, {
        paymentStatus: payment.status === 'completed' ? 'paid' : 'pending'
      });
    }

    const populatedPayment = await Payment.findById(payment._id)
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .populate('booking');

    res.status(201).json({ 
      message: 'Payment processed successfully', 
      payment: populatedPayment 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error processing payment', error: error.message });
  }
});

// Get user payments
router.get('/my-payments', authenticateToken, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'student') {
      query.student = req.user.id;
    } else if (req.user.role === 'instructor') {
      query.instructor = req.user.id;
    }

    const payments = await Payment.find(query)
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .populate('booking')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching payments' });
  }
});

// Get all payments (admin only)
router.get('/', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .populate('booking')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching payments' });
  }
});

// Update payment status
router.put('/:id/status', authenticateToken, authorizeRoles('admin', 'instructor'), async (req, res) => {
  try {
    const { status } = req.body;
    
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('booking');

    // Update related booking status
    if (payment.booking) {
      let bookingPaymentStatus = 'pending';
      if (status === 'completed') bookingPaymentStatus = 'paid';
      if (status === 'refunded') bookingPaymentStatus = 'refunded';
      
      await Booking.findByIdAndUpdate(payment.booking._id, {
        paymentStatus: bookingPaymentStatus
      });
    }

    res.json({ message: 'Payment status updated successfully', payment });
  } catch (error) {
    res.status(500).json({ message: 'Error updating payment status' });
  }
});

module.exports = router;