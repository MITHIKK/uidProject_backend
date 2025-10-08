const express = require('express');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Feedback = require('../models/Feedback');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Booking Reports
router.get('/bookings', authenticateToken, authorizeRoles('admin', 'instructor'), async (req, res) => {
  try {
    const { startDate, endDate, status, instructor, student } = req.query;
    
    let query = {};
    
    // Date range filter
    if (startDate && endDate) {
      query.lessonDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    // Status filter
    if (status) query.status = status;
    
    // Role-based filtering
    if (req.user.role === 'instructor') {
      query.instructor = req.user.id;
    } else {
      if (instructor) query.instructor = instructor;
      if (student) query.student = student;
    }

    const bookings = await Booking.find(query)
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .sort({ lessonDate: -1 });

    // Calculate statistics
    const stats = {
      total: bookings.length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      completed: bookings.filter(b => b.status === 'completed').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      totalRevenue: bookings.reduce((sum, b) => sum + (b.totalCost || 0), 0),
      avgLessonCost: bookings.length > 0 ? bookings.reduce((sum, b) => sum + (b.totalCost || 0), 0) / bookings.length : 0
    };

    res.json({
      bookings,
      stats,
      filters: { startDate, endDate, status, instructor, student }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching booking reports', error: error.message });
  }
});

// Payment Reports
router.get('/payments', authenticateToken, authorizeRoles('admin', 'instructor'), async (req, res) => {
  try {
    const { startDate, endDate, status, paymentMethod } = req.query;
    
    let query = {};
    
    // Date range filter
    if (startDate && endDate) {
      query.paymentDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    // Status filter
    if (status) query.status = status;
    if (paymentMethod) query.paymentMethod = paymentMethod;
    
    // Role-based filtering
    if (req.user.role === 'instructor') {
      query.instructor = req.user.id;
    }

    const payments = await Payment.find(query)
      .populate('student', 'firstName lastName email')
      .populate('instructor', 'firstName lastName email')
      .populate('booking')
      .sort({ paymentDate: -1 });

    // Calculate statistics
    const stats = {
      total: payments.length,
      completed: payments.filter(p => p.status === 'completed').length,
      pending: payments.filter(p => p.status === 'pending').length,
      failed: payments.filter(p => p.status === 'failed').length,
      totalAmount: payments.reduce((sum, p) => sum + (p.totalAmount || 0), 0),
      avgPayment: payments.length > 0 ? payments.reduce((sum, p) => sum + (p.totalAmount || 0), 0) / payments.length : 0,
      byMethod: payments.reduce((acc, p) => {
        acc[p.paymentMethod] = (acc[p.paymentMethod] || 0) + 1;
        return acc;
      }, {})
    };

    res.json({
      payments,
      stats,
      filters: { startDate, endDate, status, paymentMethod }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching payment reports' });
  }
});

// Student Analytics
router.get('/students', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('firstName lastName email createdAt isActive musicalExperience preferredInstruments');

    const studentAnalytics = await Promise.all(
      students.map(async (student) => {
        const bookings = await Booking.find({ student: student._id });
        const payments = await Payment.find({ student: student._id, status: 'completed' });
        const feedback = await Feedback.find({ student: student._id });

        return {
          ...student.toObject(),
          stats: {
            totalBookings: bookings.length,
            completedLessons: bookings.filter(b => b.status === 'completed').length,
            totalSpent: payments.reduce((sum, p) => sum + p.totalAmount, 0),
            avgRating: feedback.length > 0 ? feedback.reduce((sum, f) => sum + f.overallRating, 0) / feedback.length : 0,
            feedbackCount: feedback.length
          }
        };
      })
    );

    // Overall statistics
    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.isActive).length;
    const byExperience = students.reduce((acc, s) => {
      acc[s.musicalExperience] = (acc[s.musicalExperience] || 0) + 1;
      return acc;
    }, {});

    res.json({
      students: studentAnalytics,
      summary: {
        totalStudents,
        activeStudents,
        inactiveStudents: totalStudents - activeStudents,
        byExperience
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student analytics' });
  }
});

// Instructor Performance
router.get('/instructors', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const instructors = await User.find({ role: 'instructor' })
      .select('firstName lastName email specialization hourlyRate experience');

    const instructorPerformance = await Promise.all(
      instructors.map(async (instructor) => {
        const bookings = await Booking.find({ instructor: instructor._id });
        const payments = await Payment.find({ instructor: instructor._id, status: 'completed' });
        const feedback = await Feedback.find({ instructor: instructor._id, status: 'submitted' });

        return {
          ...instructor.toObject(),
          stats: {
            totalBookings: bookings.length,
            completedLessons: bookings.filter(b => b.status === 'completed').length,
            totalEarnings: payments.reduce((sum, p) => sum + p.totalAmount, 0),
            avgRating: feedback.length > 0 ? feedback.reduce((sum, f) => sum + f.overallRating, 0) / feedback.length : 0,
            feedbackCount: feedback.length,
            cancelledLessons: bookings.filter(b => b.status === 'cancelled').length
          }
        };
      })
    );

    // Sort by rating
    instructorPerformance.sort((a, b) => b.stats.avgRating - a.stats.avgRating);

    res.json({
      instructors: instructorPerformance,
      summary: {
        totalInstructors: instructors.length,
        avgRating: instructorPerformance.reduce((sum, i) => sum + i.stats.avgRating, 0) / instructorPerformance.length,
        totalLessons: instructorPerformance.reduce((sum, i) => sum + i.stats.completedLessons, 0),
        totalEarnings: instructorPerformance.reduce((sum, i) => sum + i.stats.totalEarnings, 0)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching instructor performance' });
  }
});

// Dashboard Summary (for all roles)
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    let summary = {};

    if (req.user.role === 'admin') {
      const totalUsers = await User.countDocuments();
      const totalBookings = await Booking.countDocuments();
      const totalRevenue = await Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]);

      summary = {
        totalUsers,
        totalStudents: await User.countDocuments({ role: 'student' }),
        totalInstructors: await User.countDocuments({ role: 'instructor' }),
        totalBookings,
        totalRevenue: totalRevenue[0]?.total || 0,
        recentBookings: await Booking.find()
          .populate('student', 'firstName lastName')
          .populate('instructor', 'firstName lastName')
          .sort({ createdAt: -1 })
          .limit(5)
      };
    } else if (req.user.role === 'instructor') {
      const myBookings = await Booking.find({ instructor: req.user.id });
      const myEarnings = await Payment.aggregate([
        { $match: { instructor: req.user.id, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]);

      summary = {
        totalBookings: myBookings.length,
        completedLessons: myBookings.filter(b => b.status === 'completed').length,
        totalEarnings: myEarnings[0]?.total || 0,
        avgRating: 0, // Calculate from feedback
        upcomingLessons: await Booking.find({
          instructor: req.user.id,
          lessonDate: { $gte: new Date() },
          status: { $in: ['confirmed', 'pending'] }
        }).populate('student', 'firstName lastName').limit(5)
      };
    } else if (req.user.role === 'student') {
      const myBookings = await Booking.find({ student: req.user.id });
      const myPayments = await Payment.find({ student: req.user.id, status: 'completed' });

      summary = {
        totalBookings: myBookings.length,
        completedLessons: myBookings.filter(b => b.status === 'completed').length,
        totalSpent: myPayments.reduce((sum, p) => sum + p.totalAmount, 0),
        upcomingLessons: await Booking.find({
          student: req.user.id,
          lessonDate: { $gte: new Date() },
          status: { $in: ['confirmed', 'pending'] }
        }).populate('instructor', 'firstName lastName').limit(5)
      };
    }

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});

module.exports = router;