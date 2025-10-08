const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Info (5 fields)
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['student', 'instructor', 'admin'],
    default: 'student'
  },
  
  // Contact Details (5 fields)
  phone: {
    type: String,
    required: false
  },
  address: {
    type: String,
    required: false
  },
  city: {
    type: String,
    required: false
  },
  state: {
    type: String,
    required: false
  },
  zipCode: {
    type: String,
    required: false
  },
  
  // Student Specific Fields (8 fields) - Optional for initial registration
  dateOfBirth: {
    type: Date,
    required: false
  },
  parentName: {
    type: String,
    required: false
  },
  parentEmail: {
    type: String,
    required: false
  },
  parentPhone: {
    type: String,
    required: false
  },
  emergencyContact: {
    type: String,
    required: false
  },
  emergencyPhone: {
    type: String,
    required: false
  },
  musicalExperience: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  preferredInstruments: [{
    type: String
  }],
  
  // Instructor Specific Fields (5 fields) - Optional for initial registration
  specialization: [{
    type: String
  }],
  experience: {
    type: Number, // years
    required: false
  },
  hourlyRate: {
    type: Number,
    required: false
  },
  bio: {
    type: String,
    required: false
  },
  qualifications: [{
    type: String
  }],
  
  // Profile & Preferences (4 fields)
  profilePicture: {
    type: String, // URL
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  timezone: {
    type: String,
    default: 'UTC'
  },
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false }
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

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);