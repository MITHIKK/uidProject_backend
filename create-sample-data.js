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

async function createSampleData() {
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

    // Create Students
    const students = [
      {
        firstName: 'Alex',
        lastName: 'Thompson',
        email: 'alex.thompson@email.com',
        password: 'student123',
        role: 'student',
        phone: '+1-555-0201',
        address: '111 Student St, Learning City',
        dateOfBirth: new Date('2005-03-15'),
        parentName: 'Robert Thompson',
        parentPhone: '+1-555-0202',
        parentEmail: 'robert.thompson@email.com',
        emergencyContact: 'Mary Thompson',
        emergencyPhone: '+1-555-0203',
        preferredInstruments: ['Piano'],
        skillLevel: 'beginner',
        learningGoals: 'Learn to play classical piano pieces',
        previousExperience: 'No prior experience'
      },
      {
        firstName: 'Jessica',
        lastName: 'Davis',
        email: 'jessica.davis@email.com',
        password: 'student123',
        role: 'student',
        phone: '+1-555-0204',
        address: '222 Music Ave, Harmony Heights',
        dateOfBirth: new Date('2003-07-22'),
        parentName: 'Jennifer Davis',
        parentPhone: '+1-555-0205',
        parentEmail: 'jennifer.davis@email.com',
        emergencyContact: 'Michael Davis',
        emergencyPhone: '+1-555-0206',
        preferredInstruments: ['Guitar'],
        skillLevel: 'intermediate',
        learningGoals: 'Improve fingerpicking techniques and learn songwriting',
        previousExperience: 'Self-taught for 2 years'
      },
      {
        firstName: 'Ryan',
        lastName: 'Martinez',
        email: 'ryan.martinez@email.com',
        password: 'student123',
        role: 'student',
        phone: '+1-555-0207',
        address: '333 Beat Blvd, Rhythm City',
        dateOfBirth: new Date('2004-11-10'),
        parentName: 'Carlos Martinez',
        parentPhone: '+1-555-0208',
        parentEmail: 'carlos.martinez@email.com',
        emergencyContact: 'Sofia Martinez',
        emergencyPhone: '+1-555-0209',
        preferredInstruments: ['Drums'],
        skillLevel: 'beginner',
        learningGoals: 'Learn basic drum patterns and play in a band',
        previousExperience: 'Played air drums for years!'
      },
      {
        firstName: 'Olivia',
        lastName: 'Anderson',
        email: 'olivia.anderson@email.com',
        password: 'student123',
        role: 'student',
        phone: '+1-555-0210',
        address: '444 String St, Classical Corner',
        dateOfBirth: new Date('2002-01-18'),
        parentName: 'Lisa Anderson',
        parentPhone: '+1-555-0211',
        parentEmail: 'lisa.anderson@email.com',
        emergencyContact: 'John Anderson',
        emergencyPhone: '+1-555-0212',
        preferredInstruments: ['Violin'],
        skillLevel: 'intermediate',
        learningGoals: 'Prepare for orchestra auditions',
        previousExperience: 'School orchestra for 3 years'
      },
      {
        firstName: 'Mason',
        lastName: 'Lee',
        email: 'mason.lee@email.com',
        password: 'student123',
        role: 'student',
        phone: '+1-555-0213',
        address: '555 Melody Lane, Song City',
        dateOfBirth: new Date('2006-09-05'),
        parentName: 'Anna Lee',
        parentPhone: '+1-555-0214',
        parentEmail: 'anna.lee@email.com',
        emergencyContact: 'James Lee',
        emergencyPhone: '+1-555-0215',
        preferredInstruments: ['Piano', 'Guitar'],
        skillLevel: 'beginner',
        learningGoals: 'Learn both piano and guitar to write songs',
        previousExperience: 'None, but very enthusiastic!'
      },
      {
        firstName: 'Sophie',
        lastName: 'Brown',
        email: 'sophie.brown@email.com',
        password: 'student123',
        role: 'student',
        phone: '+1-555-0216',
        address: '666 Harmony Ave, Music Valley',
        dateOfBirth: new Date('2003-12-12'),
        parentName: 'Karen Brown',
        parentPhone: '+1-555-0217',
        parentEmail: 'karen.brown@email.com',
        emergencyContact: 'Steve Brown',
        emergencyPhone: '+1-555-0218',
        preferredInstruments: ['Guitar', 'Bass Guitar'],
        skillLevel: 'intermediate',
        learningGoals: 'Join a rock band and perform live',
        previousExperience: 'Garage band with friends'
      }
    ];

    const createdStudents = [];
    for (const studentData of students) {
      const student = new User(studentData);
      await student.save();
      createdStudents.push(student);
    }
    console.log(`✅ Created ${createdStudents.length} students`);

    console.log('\n🎵 Sample data created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('👑 Admin: admin@musicschool.com / admin123');
    console.log('🎓 Mentors: [firstname.lastname]@musicschool.com / mentor123');
    console.log('🎒 Students: [firstname.lastname]@email.com / student123');
    console.log('\nExamples:');
    console.log('🎹 Piano Mentor: sarah.johnson@musicschool.com / mentor123');
    console.log('🎸 Guitar Mentor: mike.rodriguez@musicschool.com / mentor123');
    console.log('🎓 Student: alex.thompson@email.com / student123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating sample data:', error);
    process.exit(1);
  }
}

createSampleData();