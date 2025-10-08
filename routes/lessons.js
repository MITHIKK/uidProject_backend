const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const Lesson = require('../models/Lesson');
const User = require('../models/User');

const router = express.Router();

// Book a new lesson (Student creates a lesson request)
router.post('/book', authenticateToken, async (req, res) => {
  try {
    const {
      instructorId,
      instrument,
      lessonLevel,
      duration,
      lessonDate,
      lessonTime,
      location,
      meetingLink,
      venue,
      lessonGoals,
      studentNotes
    } = req.body;

    // Get student info from authenticated user
    const student = await User.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Get instructor info
    const instructor = await User.findById(instructorId);
    if (!instructor || instructor.role !== 'instructor') {
      return res.status(404).json({ message: 'Instructor not found' });
    }

    // Calculate payment amount based on duration and instructor rate
    const hourlyRate = instructor.hourlyRate || 50;
    const paymentAmount = (duration / 60) * hourlyRate;

    // Create new lesson
    const lesson = new Lesson({
      studentId: student._id,
      studentName: `${student.firstName} ${student.lastName}`,
      studentEmail: student.email,
      studentPhone: student.phone,
      instructorId: instructor._id,
      instructorName: `${instructor.firstName} ${instructor.lastName}`,
      instrument,
      lessonLevel,
      duration,
      lessonDate: new Date(lessonDate),
      lessonTime,
      location,
      meetingLink: location === 'online' ? meetingLink : undefined,
      venue: location !== 'online' ? venue : undefined,
      paymentAmount,
      lessonGoals,
      studentNotes,
      status: 'pending',
      paymentStatus: 'pending'
    });

    await lesson.save();

    console.log(`📚 New lesson booked:`, {
      id: lesson._id,
      student: lesson.studentName,
      instructor: lesson.instructorName,
      instrument: lesson.instrument,
      date: lesson.lessonDate,
      status: lesson.status
    });

    res.status(201).json({
      message: 'Lesson booked successfully! Waiting for instructor confirmation.',
      lesson: {
        id: lesson._id,
        instructor: lesson.instructorName,
        instrument: lesson.instrument,
        date: lesson.getFormattedDateTime(),
        status: lesson.status,
        paymentAmount: lesson.paymentAmount
      }
    });

  } catch (error) {
    console.error('Lesson booking error:', error);
    res.status(500).json({ message: 'Failed to book lesson', error: error.message });
  }
});

// Get lessons for authenticated user
router.get('/my-lessons', authenticateToken, async (req, res) => {
  try {
    let lessons;
    
    if (req.user.role === 'instructor') {
      // Get lessons where user is the instructor
      const user = await User.findById(req.user.id);
      lessons = await Lesson.findByInstructor(user._id);
    } else {
      // Get lessons where user is the student
      lessons = await Lesson.find({ studentId: req.user.id })
        .populate('instructorId', 'firstName lastName email phone');
    }

    res.json({ lessons });
  } catch (error) {
    console.error('Error fetching lessons:', error);
    res.status(500).json({ message: 'Failed to fetch lessons' });
  }
});

// Get instructor's pending lessons
router.get('/pending', authenticateToken, authorizeRoles('instructor'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const pendingLessons = await Lesson.findPendingLessons(user._id);
    
    res.json({ lessons: pendingLessons });
  } catch (error) {
    console.error('Error fetching pending lessons:', error);
    res.status(500).json({ message: 'Failed to fetch pending lessons' });
  }
});

// Get instructor's upcoming confirmed lessons
router.get('/upcoming', authenticateToken, authorizeRoles('instructor'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const upcomingLessons = await Lesson.findUpcomingLessons(user._id);
    
    res.json({ lessons: upcomingLessons });
  } catch (error) {
    console.error('Error fetching upcoming lessons:', error);
    res.status(500).json({ message: 'Failed to fetch upcoming lessons' });
  }
});

// Confirm a lesson (Instructor accepts)
router.put('/:lessonId/confirm', authenticateToken, authorizeRoles('instructor'), async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { instructorNotes } = req.body;

    const lesson = await Lesson.findOne({ _id: lessonId, instructorId: req.user.id });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    if (lesson.status !== 'pending') {
      return res.status(400).json({ message: 'Lesson is not in pending status' });
    }

    lesson.status = 'confirmed';
    if (instructorNotes) {
      lesson.instructorNotes = instructorNotes;
    }

    await lesson.save();

    console.log(`✅ Lesson confirmed:`, {
      id: lesson._id,
      student: lesson.studentName,
      instructor: lesson.instructorName,
      date: lesson.lessonDate
    });

    res.json({ 
      message: 'Lesson confirmed successfully!',
      lesson: {
        id: lesson._id,
        status: lesson.status,
        student: lesson.studentName,
        date: lesson.getFormattedDateTime()
      }
    });
  } catch (error) {
    console.error('Error confirming lesson:', error);
    res.status(500).json({ message: 'Failed to confirm lesson' });
  }
});

// Reject a lesson (Instructor declines)
router.put('/:lessonId/reject', authenticateToken, authorizeRoles('instructor'), async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { reason } = req.body;

    const lesson = await Lesson.findOne({ _id: lessonId, instructorId: req.user.id });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    if (lesson.status !== 'pending') {
      return res.status(400).json({ message: 'Lesson is not in pending status' });
    }

    lesson.status = 'rejected';
    if (reason) {
      lesson.instructorNotes = reason;
    }

    await lesson.save();

    console.log(`❌ Lesson rejected:`, {
      id: lesson._id,
      student: lesson.studentName,
      reason: reason || 'No reason provided'
    });

    res.json({ 
      message: 'Lesson has been declined. Student can book another time slot.',
      lesson: {
        id: lesson._id,
        status: lesson.status
      }
    });
  } catch (error) {
    console.error('Error rejecting lesson:', error);
    res.status(500).json({ message: 'Failed to reject lesson' });
  }
});

// Start a lesson (Instructor marks as started)
router.put('/:lessonId/start', authenticateToken, authorizeRoles('instructor'), async (req, res) => {
  try {
    const { lessonId } = req.params;

    const lesson = await Lesson.findOne({ _id: lessonId, instructorId: req.user.id });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    if (!lesson.canStart()) {
      return res.status(400).json({ message: 'Lesson cannot be started at this time' });
    }

    // Mark lesson as in progress
    lesson.status = 'in-progress';
    await lesson.save();

    console.log(`🎵 Lesson started:`, {
      id: lesson._id,
      student: lesson.studentName,
      instructor: lesson.instructorName
    });

    res.json({ 
      message: 'Lesson started successfully!',
      meetingLink: lesson.meetingLink,
      lesson: {
        id: lesson._id,
        student: lesson.studentName,
        duration: lesson.duration,
        location: lesson.location
      }
    });
  } catch (error) {
    console.error('Error starting lesson:', error);
    res.status(500).json({ message: 'Failed to start lesson' });
  }
});

// Complete a lesson
router.put('/:lessonId/complete', authenticateToken, authorizeRoles('instructor'), async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { instructorNotes, nextLessonSuggestions } = req.body;

    const lesson = await Lesson.findOne({ _id: lessonId, instructorId: req.user.id });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    lesson.status = 'completed';
    lesson.completedAt = new Date();
    if (instructorNotes) lesson.instructorNotes = instructorNotes;

    await lesson.save();

    res.json({ 
      message: 'Lesson marked as completed!',
      lesson: {
        id: lesson._id,
        status: lesson.status,
        completedAt: lesson.completedAt
      }
    });
  } catch (error) {
    console.error('Error completing lesson:', error);
    res.status(500).json({ message: 'Failed to complete lesson' });
  }
});

// Get lesson details
router.get('/:lessonId', authenticateToken, async (req, res) => {
  try {
    const { lessonId } = req.params;
    const lesson = await Lesson.findById(lessonId)
      .populate('studentId', 'firstName lastName email phone')
      .populate('instructorId', 'firstName lastName email phone');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check if user has permission to view this lesson
    const canView = lesson.studentId._id.toString() === req.user.id || 
                   lesson.instructorId._id.toString() === req.user.id;
    
    if (!canView) {
      return res.status(403).json({ message: 'Not authorized to view this lesson' });
    }

    res.json({ lesson });
  } catch (error) {
    console.error('Error fetching lesson details:', error);
    res.status(500).json({ message: 'Failed to fetch lesson details' });
  }
});

// Update payment status (for payment processing)
router.put('/:lessonId/payment', authenticateToken, async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { paymentStatus } = req.body;

    const lesson = await Lesson.findOne({ 
      _id: lessonId, 
      $or: [{ studentId: req.user.id }, { instructorId: req.user.id }]
    });

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    lesson.paymentStatus = paymentStatus;
    await lesson.save();

    res.json({ 
      message: 'Payment status updated',
      lesson: {
        id: lesson._id,
        paymentStatus: lesson.paymentStatus
      }
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({ message: 'Failed to update payment status' });
  }
});

module.exports = router;
