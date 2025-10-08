const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/uidproject')
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB error:', err.message));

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

const User = mongoose.model('User', userSchema);

async function seedDatabase() {
  try {
    // Clear existing data
    await User.deleteMany({});
    console.log('🧹 Cleared existing users');

    // Create Admin
    const admin = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@musicschool.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1-555-0001',
      address: '123 Music Street, Harmony City'
    });
    await admin.save();
    console.log('✅ Created Admin user');

    // Create Mentors
    const mentors = [
      {
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@musicschool.com',
        password: 'mentor123',
        role: 'mentor',
        phone: '+1-555-0101',
        address: '456 Piano Lane, Melody Town',
        instruments: ['Piano', 'Keyboard'],
        specialization: ['Classical', 'Jazz', 'Contemporary'],
        experience: 8,
        qualifications: ['Bachelor of Music', 'Piano Performance Certificate'],
        hourlyRate: 50,
        bio: 'Experienced piano instructor with 8 years of teaching experience. Specializes in classical and contemporary styles.',
        availability: {
          monday: ['09:00', '10:00', '11:00', '14:00', '15:00'],
          tuesday: ['09:00', '10:00', '11:00', '14:00', '15:00'],
          wednesday: ['09:00', '10:00', '11:00', '14:00', '15:00'],
          thursday: ['09:00', '10:00', '11:00', '14:00', '15:00'],
          friday: ['09:00', '10:00', '11:00', '14:00', '15:00'],
          saturday: ['10:00', '11:00', '12:00'],
          sunday: []
        },
        maxStudents: 15
      },
      {
        firstName: 'Mike',
        lastName: 'Rodriguez',
        email: 'mike.rodriguez@musicschool.com',
        password: 'mentor123',
        role: 'mentor',
        phone: '+1-555-0102',
        address: '789 Guitar Street, Rock City',
        instruments: ['Guitar', 'Bass Guitar'],
        specialization: ['Rock', 'Blues', 'Folk'],
        experience: 12,
        qualifications: ['Guitar Performance Diploma', 'Music Theory Certificate'],
        hourlyRate: 60,
        bio: 'Professional guitarist with 12 years of experience. Specializes in rock, blues, and folk music.',
        availability: {
          monday: ['10:00', '11:00', '12:00', '16:00', '17:00'],
          tuesday: ['10:00', '11:00', '12:00', '16:00', '17:00'],
          wednesday: ['10:00', '11:00', '12:00', '16:00', '17:00'],
          thursday: ['10:00', '11:00', '12:00', '16:00', '17:00'],
          friday: ['10:00', '11:00', '12:00', '16:00', '17:00'],
          saturday: ['09:00', '10:00', '11:00'],
          sunday: ['14:00', '15:00', '16:00']
        },
        maxStudents: 20
      },
      {
        firstName: 'Emma',
        lastName: 'Chen',
        email: 'emma.chen@musicschool.com',
        password: 'mentor123',
        role: 'mentor',
        phone: '+1-555-0103',
        address: '321 Violin Ave, Classical Heights',
        instruments: ['Violin', 'Viola'],
        specialization: ['Classical', 'Chamber Music'],
        experience: 10,
        qualifications: ['Master of Music', 'Violin Performance'],
        hourlyRate: 70,
        bio: 'Classical violinist with 10 years of teaching experience. Specializes in classical and chamber music.',
        availability: {
          monday: ['08:00', '09:00', '10:00', '15:00', '16:00'],
          tuesday: ['08:00', '09:00', '10:00', '15:00', '16:00'],
          wednesday: ['08:00', '09:00', '10:00', '15:00', '16:00'],
          thursday: ['08:00', '09:00', '10:00', '15:00', '16:00'],
          friday: ['08:00', '09:00', '10:00', '15:00', '16:00'],
          saturday: ['09:00', '10:00', '11:00', '12:00'],
          sunday: []
        },
        maxStudents: 12
      },
      {
        firstName: 'David',
        lastName: 'Williams',
        email: 'david.williams@musicschool.com',
        password: 'mentor123',
        role: 'mentor',
        phone: '+1-555-0104',
        address: '654 Drum Circle, Beat Town',
        instruments: ['Drums', 'Percussion'],
        specialization: ['Rock', 'Jazz', 'Latin'],
        experience: 15,
        qualifications: ['Percussion Performance Certificate', 'Jazz Studies'],
        hourlyRate: 55,
        bio: 'Professional drummer with 15 years of experience in various genres including rock, jazz, and Latin music.',
        availability: {
          monday: ['11:00', '12:00', '13:00', '17:00', '18:00'],
          tuesday: ['11:00', '12:00', '13:00', '17:00', '18:00'],
          wednesday: ['11:00', '12:00', '13:00', '17:00', '18:00'],
          thursday: ['11:00', '12:00', '13:00', '17:00', '18:00'],
          friday: ['11:00', '12:00', '13:00', '17:00', '18:00'],
          saturday: ['10:00', '11:00', '12:00', '13:00'],
          sunday: ['15:00', '16:00', '17:00']
        },
        maxStudents: 18
      }
    ];

    const createdMentors = [];
    for (const mentorData of mentors) {
      const mentor = new User(mentorData);
      await mentor.save();
      createdMentors.push(mentor);
    }
    console.log(`✅ Created ${createdMentors.length} mentors`);

    console.log('\n🎵 Database seeded successfully (No default students)!');
    console.log('\n📋 Login Credentials:');
    console.log('👑 Admin: admin@musicschool.com / admin123');
    console.log('🎓 Mentors:');
    console.log('  🎹 Piano: sarah.johnson@musicschool.com / mentor123');
    console.log('  🎸 Guitar: mike.rodriguez@musicschool.com / mentor123');
    console.log('  🎻 Violin: emma.chen@musicschool.com / mentor123');
    console.log('  🥁 Drums: david.williams@musicschool.com / mentor123');
    console.log('\n✨ Students can now register dynamically through the registration system!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();