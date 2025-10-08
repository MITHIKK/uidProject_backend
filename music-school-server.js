const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const stripe = require('stripe')('sk_test_51234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12'); // Use your secret key

const app = express();
const PORT = 5001;
const JWT_SECRET = 'music-school-secret-key-2024';

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001', 
    'http://localhost:3002',
    'http://localhost:3003',
    'http://localhost:3004',
    'http://localhost:3005'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Enhanced User Schema for Music School
const userSchema = new mongoose.Schema({
  // Basic Info
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'mentor', 'admin'], required: true },
  phone: { type: String },
  address: { type: String },
  
  // Student Specific Fields
  dateOfBirth: { type: Date },
  parentName: { type: String },
  parentPhone: { type: String },
  parentEmail: { type: String },
  emergencyContact: { type: String },
  emergencyPhone: { type: String },
  preferredInstruments: [{ type: String }],
  skillLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  learningGoals: { type: String },
  previousExperience: { type: String },
  assignedMentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Mentor Specific Fields
  instruments: [{ type: String }],
  specialization: [{ type: String }],
  experience: { type: Number },
  qualifications: [{ type: String }],
  hourlyRate: { type: Number },
  bio: { type: String },
  availability: {
    monday: [{ type: String }],
    tuesday: [{ type: String }],
    wednesday: [{ type: String }],
    thursday: [{ type: String }],
    friday: [{ type: String }],
    saturday: [{ type: String }],
    sunday: [{ type: String }]
  },
  maxStudents: { type: Number, default: 20 },
  currentStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  // Common Fields
  profilePicture: { type: String },
  isActive: { type: Boolean, default: true },
  registrationDate: { type: Date, default: Date.now },
  lastLogin: { type: Date }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

// Lesson Schema
const lessonSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  instrument: { type: String, required: true },
  lessonType: { type: String, enum: ['online', 'offline'], required: true },
  duration: { type: Number, required: true }, // in minutes
  scheduledDate: { type: Date, required: true },
  scheduledTime: { type: String, required: true },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled', 'missed'], default: 'scheduled' },
  meetingLink: { type: String }, // for online lessons
  venue: { type: String }, // for offline lessons
  lessonNotes: { type: String },
  homework: { type: String },
  progress: { type: String },
  rating: { type: Number, min: 1, max: 5 },
  feedback: { type: String }
}, { timestamps: true });

// Payment Schema
const paymentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['upi', 'card', 'cash'], required: true },
  upiId: { type: String },
  transactionId: { type: String, unique: true },
  status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
  receiptNumber: { type: String, unique: true },
  paymentDate: { type: Date, default: Date.now },
  description: { type: String }
}, { timestamps: true });

// Generate unique transaction ID
paymentSchema.pre('save', function(next) {
  if (!this.transactionId) {
    this.transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
  }
  if (!this.receiptNumber) {
    this.receiptNumber = 'RCP' + Date.now() + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

// Notification Schema
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['assignment', 'lesson', 'payment', 'general'], required: true },
  read: { type: Boolean, default: false },
  data: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Lesson = mongoose.model('Lesson', lessonSchema);
const Payment = mongoose.model('Payment', paymentSchema);
const Notification = mongoose.model('Notification', notificationSchema);

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/uidproject')
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB error:', err.message));

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
};

// Middleware to authenticate token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Helper function to create notification
const createNotification = async (userId, title, message, type, data = {}) => {
  try {
    const notification = new Notification({
      user: userId,
      title,
      message,
      type,
      data
    });
    await notification.save();
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// ROUTES

// 1. Authentication Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, ...otherData } = req.body;

    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = new User({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password,
      role,
      ...otherData
    });

    await user.save();
    
    // Create welcome notification
    await createNotification(
      user._id, 
      'Welcome to Music School!', 
      `Welcome ${firstName}! Your account has been created successfully.`, 
      'general'
    );

    const token = generateToken(user._id);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  res.json(req.user);
});

// 2. User Management Routes
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    const { role } = req.query;
    let query = {};
    
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select('-password')
      .populate('assignedMentor', 'firstName lastName email phone instruments')
      .populate('currentStudents', 'firstName lastName email preferredInstruments skillLevel');

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// 3. Mentor Assignment Routes (Admin only)
app.post('/api/admin/assign-mentor', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { studentId, mentorId } = req.body;

    const student = await User.findById(studentId);
    const mentor = await User.findById(mentorId);

    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!mentor || mentor.role !== 'mentor') {
      return res.status(404).json({ message: 'Mentor not found' });
    }

    // Check if mentor has capacity
    if (mentor.currentStudents.length >= mentor.maxStudents) {
      return res.status(400).json({ message: 'Mentor has reached maximum student capacity' });
    }

    // Assign mentor to student
    student.assignedMentor = mentorId;
    await student.save();

    // Add student to mentor's list
    if (!mentor.currentStudents.includes(studentId)) {
      mentor.currentStudents.push(studentId);
      await mentor.save();
    }

    // Create notifications
    await createNotification(
      studentId, 
      'Mentor Assigned!', 
      `You have been assigned ${mentor.firstName} ${mentor.lastName} as your mentor. Contact: ${mentor.phone}`, 
      'assignment',
      { mentorId, mentorName: `${mentor.firstName} ${mentor.lastName}`, mentorPhone: mentor.phone, mentorEmail: mentor.email }
    );

    await createNotification(
      mentorId, 
      'New Student Assigned!', 
      `${student.firstName} ${student.lastName} has been assigned to you as a student.`, 
      'assignment',
      { studentId, studentName: `${student.firstName} ${student.lastName}` }
    );

    res.json({ message: 'Mentor assigned successfully' });
  } catch (error) {
    console.error('Assignment error:', error);
    res.status(500).json({ message: 'Assignment failed' });
  }
});

// Auto-assign mentor based on instrument preference
app.post('/api/admin/auto-assign-mentor', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { studentId } = req.body;
    const student = await User.findById(studentId);

    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (student.assignedMentor) {
      return res.status(400).json({ message: 'Student already has an assigned mentor' });
    }

    // Find suitable mentor
    const availableMentors = await User.find({
      role: 'mentor',
      instruments: { $in: student.preferredInstruments },
      $expr: { $lt: [{ $size: "$currentStudents" }, "$maxStudents"] }
    });

    if (availableMentors.length === 0) {
      return res.status(404).json({ message: 'No available mentors found for the preferred instruments' });
    }

    // Select mentor with least students
    const selectedMentor = availableMentors.sort((a, b) => a.currentStudents.length - b.currentStudents.length)[0];

    // Assign mentor
    student.assignedMentor = selectedMentor._id;
    await student.save();

    selectedMentor.currentStudents.push(studentId);
    await selectedMentor.save();

    // Create notifications
    await createNotification(
      studentId, 
      'Mentor Auto-Assigned!', 
      `You have been automatically assigned ${selectedMentor.firstName} ${selectedMentor.lastName} as your mentor. Contact: ${selectedMentor.phone}`, 
      'assignment',
      { 
        mentorId: selectedMentor._id, 
        mentorName: `${selectedMentor.firstName} ${selectedMentor.lastName}`, 
        mentorPhone: selectedMentor.phone, 
        mentorEmail: selectedMentor.email 
      }
    );

    await createNotification(
      selectedMentor._id, 
      'New Student Auto-Assigned!', 
      `${student.firstName} ${student.lastName} has been automatically assigned to you.`, 
      'assignment',
      { studentId, studentName: `${student.firstName} ${student.lastName}` }
    );

    res.json({ 
      message: 'Mentor auto-assigned successfully', 
      mentor: {
        id: selectedMentor._id,
        name: `${selectedMentor.firstName} ${selectedMentor.lastName}`,
        phone: selectedMentor.phone,
        email: selectedMentor.email,
        instruments: selectedMentor.instruments
      }
    });
  } catch (error) {
    console.error('Auto-assignment error:', error);
    res.status(500).json({ message: 'Auto-assignment failed' });
  }
});

// 4. Lesson Management Routes
app.post('/api/lessons/book', authenticateToken, async (req, res) => {
  try {
    const lessonData = {
      ...req.body,
      student: req.user.id
    };

    const lesson = new Lesson(lessonData);
    await lesson.save();

    const populatedLesson = await Lesson.findById(lesson._id)
      .populate('student', 'firstName lastName email')
      .populate('mentor', 'firstName lastName email phone');

    // Create notifications
    await createNotification(
      lesson.mentor, 
      'New Lesson Booked!', 
      `${populatedLesson.student.firstName} has booked a ${lesson.instrument} lesson on ${lesson.scheduledDate.toDateString()}`, 
      'lesson',
      { lessonId: lesson._id }
    );

    res.status(201).json({ 
      message: 'Lesson booked successfully', 
      lesson: populatedLesson 
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ message: 'Lesson booking failed' });
  }
});

app.get('/api/lessons/my-lessons', authenticateToken, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'student') {
      query.student = req.user.id;
    } else if (req.user.role === 'mentor') {
      query.mentor = req.user.id;
    }

    const lessons = await Lesson.find(query)
      .populate('student', 'firstName lastName email phone')
      .populate('mentor', 'firstName lastName email phone instruments')
      .sort({ scheduledDate: -1 });

    res.json(lessons);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching lessons' });
  }
});

// 5. Payment Routes

// Create Stripe Payment Intent
app.post('/api/payments/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'usd', metadata } = req.body;
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount, // Amount in cents
      currency,
      metadata: metadata || {},
      automatic_payment_methods: {
        enabled: true,
      },
    });
    
    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({ 
      error: 'Failed to create payment intent',
      message: error.message 
    });
  }
});

// Handle Stripe webhook events
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = 'whsec_your_webhook_secret_here'; // Replace with your webhook secret
  
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  try {
    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        console.log('PaymentIntent succeeded:', paymentIntent.id);
        
        // Create payment record in database
        const payment = new Payment({
          student: paymentIntent.metadata.studentId,
          mentor: paymentIntent.metadata.instructorId,
          lesson: paymentIntent.metadata.lessonId,
          amount: paymentIntent.amount / 100, // Convert from cents
          paymentMethod: 'card',
          transactionId: paymentIntent.id,
          status: 'completed',
          description: paymentIntent.description || 'Music lesson payment'
        });
        
        await payment.save();
        
        // Create notifications if student and mentor IDs are available
        if (paymentIntent.metadata.studentId) {
          await createNotification(
            paymentIntent.metadata.studentId,
            'Payment Successful!',
            `Your payment of $${(paymentIntent.amount / 100).toFixed(2)} has been processed successfully.`,
            'payment',
            { paymentId: payment._id, transactionId: paymentIntent.id }
          );
        }
        
        if (paymentIntent.metadata.instructorId) {
          await createNotification(
            paymentIntent.metadata.instructorId,
            'Payment Received!',
            `You have received a payment of $${(paymentIntent.amount / 100).toFixed(2)} for a lesson.`,
            'payment',
            { paymentId: payment._id, transactionId: paymentIntent.id }
          );
        }
        
        break;
        
      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        console.log('PaymentIntent failed:', failedPayment.id);
        
        // Handle failed payment
        if (failedPayment.metadata.studentId) {
          await createNotification(
            failedPayment.metadata.studentId,
            'Payment Failed',
            'Your payment could not be processed. Please try again.',
            'payment',
            { transactionId: failedPayment.id, error: true }
          );
        }
        
        break;
        
      default:
        console.log(`Unhandled event type ${event.type}`);
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook event:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

app.post('/api/payments/process', authenticateToken, async (req, res) => {
  try {
    const { mentorId, amount, paymentMethod, upiId, description } = req.body;

    const payment = new Payment({
      student: req.user.id,
      mentor: mentorId,
      amount,
      paymentMethod,
      upiId,
      description,
      status: 'processing'
    });

    await payment.save();

    // Simulate payment processing
    setTimeout(async () => {
      try {
        payment.status = 'completed';
        await payment.save();

        // Create notifications
        await createNotification(
          req.user.id, 
          'Payment Successful!', 
          `Your payment of ₹${amount} has been processed successfully. Receipt: ${payment.receiptNumber}`, 
          'payment',
          { paymentId: payment._id, receiptNumber: payment.receiptNumber }
        );

        await createNotification(
          mentorId, 
          'Payment Received!', 
          `You have received a payment of ₹${amount} from ${req.user.firstName} ${req.user.lastName}`, 
          'payment',
          { paymentId: payment._id, amount }
        );
      } catch (error) {
        console.error('Payment update error:', error);
      }
    }, 3000);

    res.json({ 
      message: 'Payment processing initiated', 
      transactionId: payment.transactionId,
      receiptNumber: payment.receiptNumber
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ message: 'Payment processing failed' });
  }
});

app.get('/api/payments/receipt/:receiptNumber', authenticateToken, async (req, res) => {
  try {
    const payment = await Payment.findOne({ receiptNumber: req.params.receiptNumber })
      .populate('student', 'firstName lastName email')
      .populate('mentor', 'firstName lastName email');

    if (!payment) {
      return res.status(404).json({ message: 'Receipt not found' });
    }

    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching receipt' });
  }
});

// 6. Notification Routes
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notifications' });
  }
});

app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating notification' });
  }
});

// 7. Dashboard Data Routes
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    let stats = {};

    if (req.user.role === 'admin') {
      const totalStudents = await User.countDocuments({ role: 'student' });
      const totalMentors = await User.countDocuments({ role: 'mentor' });
      const totalLessons = await Lesson.countDocuments();
      const totalRevenue = await Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      stats = {
        totalStudents,
        totalMentors,
        totalLessons,
        totalRevenue: totalRevenue[0]?.total || 0,
        recentRegistrations: await User.find()
          .sort({ registrationDate: -1 })
          .limit(5)
          .select('firstName lastName role registrationDate'),
        pendingAssignments: await User.countDocuments({ role: 'student', assignedMentor: null })
      };
    } else if (req.user.role === 'mentor') {
      const myStudents = await User.countDocuments({ assignedMentor: req.user.id });
      const myLessons = await Lesson.countDocuments({ mentor: req.user.id });
      const myEarnings = await Payment.aggregate([
        { $match: { mentor: req.user.id, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      stats = {
        totalStudents: myStudents,
        totalLessons: myLessons,
        totalEarnings: myEarnings[0]?.total || 0,
        upcomingLessons: await Lesson.find({
          mentor: req.user.id,
          scheduledDate: { $gte: new Date() },
          status: 'scheduled'
        }).populate('student', 'firstName lastName').limit(5)
      };
    } else if (req.user.role === 'student') {
      const myLessons = await Lesson.countDocuments({ student: req.user.id });
      const myPayments = await Payment.aggregate([
        { $match: { student: req.user.id, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      stats = {
        totalLessons: myLessons,
        totalSpent: myPayments[0]?.total || 0,
        assignedMentor: req.user.assignedMentor ? await User.findById(req.user.assignedMentor).select('firstName lastName phone email instruments') : null,
        upcomingLessons: await Lesson.find({
          student: req.user.id,
          scheduledDate: { $gte: new Date() },
          status: 'scheduled'
        }).populate('mentor', 'firstName lastName').limit(5)
      };
    }

    res.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: '🎵 Music School API is working!', timestamp: new Date() });
});

app.get('/', (req, res) => {
  res.json({ message: '🎵 Welcome to Music School Management System' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Music School Server running on http://localhost:${PORT}`);
  console.log(`🔧 Test it: http://localhost:${PORT}/api/test`);
  console.log(`📚 Database: uidproject`);
});

module.exports = app;