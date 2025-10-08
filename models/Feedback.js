const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  // Core feedback info (5 fields)
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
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
  feedbackType: {
    type: String,
    enum: ['student-to-instructor', 'instructor-to-student', 'mutual'],
    required: true
  },
  lessonDate: {
    type: Date,
    required: true
  },
  
  // Rating Fields (6 fields)
  overallRating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  teachingQuality: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  communication: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  punctuality: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  preparation: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  engagement: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  
  // Detailed Feedback (8 fields)
  whatWorkedWell: {
    type: String,
    required: true
  },
  areasForImprovement: {
    type: String,
    required: true
  },
  lessonObjectivesMet: {
    type: Boolean,
    required: true
  },
  technicalProgress: {
    type: String,
    enum: ['excellent', 'good', 'average', 'needs-work'],
    required: true
  },
  practiceRecommendations: {
    type: String
  },
  nextLessonGoals: {
    type: String
  },
  materialsCovered: [{
    type: String
  }],
  homeworkAssigned: {
    type: String
  },
  
  // Experience & Suggestions (6 fields)
  wouldRecommend: {
    type: Boolean,
    required: true
  },
  likelyToContinue: {
    type: Boolean,
    required: true
  },
  favoriteAspect: {
    type: String
  },
  leastFavoriteAspect: {
    type: String
  },
  suggestions: {
    type: String
  },
  additionalComments: {
    type: String
  },
  
  // Administrative (5 fields)
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'reviewed'],
    default: 'draft'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewDate: {
    type: Date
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
feedbackSchema.index({ booking: 1 });
feedbackSchema.index({ student: 1, createdAt: -1 });
feedbackSchema.index({ instructor: 1, createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);