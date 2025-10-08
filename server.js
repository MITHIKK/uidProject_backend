const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Import routes with error handling
try {
  var authRoutes = require('./routes/auth');
  var userRoutes = require('./routes/users');
  var lessonRoutes = require('./routes/lessons');
  var bookingRoutes = require('./routes/bookings');
  var paymentRoutes = require('./routes/payments');
  var feedbackRoutes = require('./routes/feedback');
  var reportRoutes = require('./routes/reports');
} catch (error) {
  console.error('Error loading routes:', error.message);
}

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/uidproject';
console.log('🔗 Connecting to MongoDB...');
mongoose.connect(MONGODB_URI)
.then(() => {
  console.log('✅ MongoDB Atlas connected successfully!');
  console.log('🍃 Database:', MONGODB_URI.includes('atlas') ? 'MongoDB Atlas Cloud' : 'Local MongoDB');
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  console.error('💡 Please check your database connection string and network connectivity.');
});

// Routes
if (authRoutes) app.use('/api/auth', authRoutes);
if (userRoutes) app.use('/api/users', userRoutes);
if (lessonRoutes) app.use('/api/lessons', lessonRoutes);
if (bookingRoutes) app.use('/api/bookings', bookingRoutes);
if (paymentRoutes) app.use('/api/payments', paymentRoutes);
if (feedbackRoutes) app.use('/api/feedback', feedbackRoutes);
if (reportRoutes) app.use('/api/reports', reportRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Music Lesson Booking System API' });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  res.status(500).json({ 
    message: 'Internal server error', 
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Handle 404 routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend should connect to: http://localhost:${PORT}`);
});
