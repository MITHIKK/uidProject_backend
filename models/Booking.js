const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  // Core booking info (8 fields)
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  instrument: {
    type: String,
    required: true
  },
  lessonType: {
    type: String,
    enum: ['individual', 'group'],
    required: true
  },
  lessonLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  duration: {
    type: Number, // in minutes
    required: true,
    enum: [30, 45, 60, 90]
  },
  lessonDate: {
    type: Date,
    required: true
  },
  lessonTime: {
    type: String,
    required: true
  },
  
  // Location & Format (4 fields)
  location: {
    type: String,
    enum: ['online', 'instructor-studio', 'student-home'],
    required: true
  },
  address: {
    type: String,
    required: function() { 
      return this.location !== 'online'; 
    }
  },
  meetingLink: {
    type: String,
    required: function() { 
      return this.location === 'online'; 
    }
  },
  roomDetails: {
    type: String
  },
  
  // Lesson Details (6 fields)
  lessonGoals: {
    type: String,
    required: true
  },
  specialRequests: {
    type: String
  },
  materialsNeeded: [{
    type: String
  }],
  previousExperience: {
    type: String
  },
  learningStyle: {
    type: String,
    enum: ['visual', 'auditory', 'kinesthetic', 'mixed']
  },
  practiceTime: {
    type: String
  },
  
  // Recurring Lessons (3 fields)
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringPattern: {
    type: String,
    enum: ['weekly', 'bi-weekly', 'monthly']
  },
  endDate: {
    type: Date
  },
  
  // Status & Administrative (6 fields)
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rescheduled'],
    default: 'pending'
  },
  totalCost: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'refunded'],
    default: 'pending'
  },
  cancellationReason: {
    type: String
  },
  rescheduledFrom: {
    type: Date
  },
  notes: {
    type: String
  },
  
  // Auto-save fields
  lastSaved: {
    type: Date,
    default: Date.now
  },
  draftData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Index for efficient queries
bookingSchema.index({ student: 1, lessonDate: 1 });
bookingSchema.index({ instructor: 1, lessonDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);