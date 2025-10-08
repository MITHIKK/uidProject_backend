const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  // Student Information
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  studentEmail: {
    type: String,
    required: true
  },
  studentPhone: {
    type: String,
    required: false
  },
  
  // Instructor Information
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  instructorName: {
    type: String,
    required: true
  },
  
  // Lesson Details
  instrument: {
    type: String,
    required: true,
    enum: ['Piano', 'Guitar', 'Violin', 'Drums', 'Flute', 'Saxophone', 'Trumpet', 'Cello', 'Voice', 'Other']
  },
  lessonType: {
    type: String,
    enum: ['individual', 'group'],
    default: 'individual'
  },
  lessonLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  duration: {
    type: Number, // in minutes
    required: true,
    min: 15,
    max: 180
  },
  
  // Scheduling
  lessonDate: {
    type: Date,
    required: true
  },
  lessonTime: {
    type: String, // Format: HH:MM
    required: true
  },
  
  // Location
  location: {
    type: String,
    enum: ['online', 'instructor-studio', 'student-home'],
    required: true
  },
  meetingLink: {
    type: String,
    required: function() {
      return this.location === 'online';
    }
  },
  venue: {
    type: String,
    required: function() {
      return this.location !== 'online';
    }
  },
  
  // Status & Payment
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  paymentAmount: {
    type: Number,
    required: true
  },
  
  // Learning Goals & Notes
  lessonGoals: {
    type: String,
    required: false
  },
  instructorNotes: {
    type: String,
    required: false
  },
  studentNotes: {
    type: String,
    required: false
  },
  
  // Session Management
  sessionCount: {
    type: Number,
    default: 1
  },
  packageId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false
  },
  
  // Completion & Feedback
  completedAt: {
    type: Date
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  feedback: {
    type: String
  },
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  bookedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // This will automatically manage createdAt and updatedAt
});

// Indexes for better query performance
lessonSchema.index({ instructorId: 1, status: 1 });
lessonSchema.index({ studentId: 1, status: 1 });
lessonSchema.index({ lessonDate: 1, status: 1 });
lessonSchema.index({ status: 1, paymentStatus: 1 });

// Pre-save middleware to update the updatedAt field
lessonSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Instance method to check if lesson can be started
lessonSchema.methods.canStart = function() {
  const now = new Date();
  const lessonDateTime = new Date(this.lessonDate);
  const timeDiff = lessonDateTime.getTime() - now.getTime();
  const minutesDiff = timeDiff / (1000 * 60);
  
  // Can start if lesson is within 30 minutes of start time
  return this.status === 'confirmed' && 
         this.paymentStatus === 'paid' && 
         minutesDiff <= 30 && 
         minutesDiff >= -15; // Allow 15 minutes late start
};

// Instance method to get formatted date/time
lessonSchema.methods.getFormattedDateTime = function() {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(this.lessonDate));
};

// Static method to find lessons by instructor
lessonSchema.statics.findByInstructor = function(instructorId, status = null) {
  const query = { instructorId };
  if (status) query.status = status;
  return this.find(query).populate('studentId', 'firstName lastName email phone');
};

// Static method to find pending lessons
lessonSchema.statics.findPendingLessons = function(instructorId) {
  return this.find({ 
    instructorId, 
    status: 'pending' 
  }).populate('studentId', 'firstName lastName email phone');
};

// Static method to find upcoming confirmed lessons
lessonSchema.statics.findUpcomingLessons = function(instructorId) {
  return this.find({ 
    instructorId, 
    status: 'confirmed',
    lessonDate: { $gte: new Date() }
  }).populate('studentId', 'firstName lastName email phone')
    .sort({ lessonDate: 1 });
};

module.exports = mongoose.model('Lesson', lessonSchema);