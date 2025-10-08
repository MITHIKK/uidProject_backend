const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
};

// Register
router.post('/register', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role,
      phone,
      address,
      city,
      state,
      zipCode,
      // Student specific fields
      dateOfBirth,
      parentName,
      parentEmail,
      parentPhone,
      emergencyContact,
      emergencyPhone,
      musicalExperience,
      preferredInstruments,
      // Instructor specific fields
      specialization,
      experience,
      hourlyRate,
      bio,
      qualifications
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Create user
    const user = new User({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password,
      role: role || 'student',
      phone,
      address,
      city,
      state,
      zipCode,
      // Conditional fields based on role
      ...(role === 'student' && {
        dateOfBirth,
        parentName,
        parentEmail,
        parentPhone,
        emergencyContact,
        emergencyPhone,
        musicalExperience,
        preferredInstruments
      }),
      ...(role === 'instructor' && {
        specialization,
        experience,
        hourlyRate,
        bio,
        qualifications
      })
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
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
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 Login attempt for:', req.body.email);
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('❌ Missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    console.log('🔍 Looking for user:', email.toLowerCase());
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log('❌ User not found');
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    console.log('✅ User found:', user.email, 'Role:', user.role);

    // Check password
    console.log('🔑 Checking password...');
    const isMatch = await user.comparePassword(password);
    console.log('🔑 Password match result:', isMatch);
    if (!isMatch) {
      console.log('❌ Password mismatch');
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check if user is active
    console.log('👤 Checking if user is active:', user.isActive);
    if (!user.isActive) {
      console.log('❌ User account is deactivated');
      return res.status(400).json({ message: 'Account is deactivated' });
    }

    // Generate token
    console.log('🎫 Generating token...');
    const token = generateToken(user._id);
    console.log('✅ Login successful for:', user.email);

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
    console.error('💥 Login error:', error);
    console.error('💥 Stack trace:', error.stack);
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user data' });
  }
});

// Auto-save user draft data
router.post('/autosave', authenticateToken, async (req, res) => {
  try {
    const { draftData } = req.body;
    
    await User.findByIdAndUpdate(req.user.id, {
      draftData,
      lastSaved: new Date()
    });

    res.json({ message: 'Draft saved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error saving draft' });
  }
});

module.exports = router;