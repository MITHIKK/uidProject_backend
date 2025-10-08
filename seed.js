const mongoose = require('mongoose');
const User = require('./models/User');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');
const Feedback = require('./models/Feedback');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/uidproject')
.then(() => console.log('Connected to MongoDB for seeding'))
.catch(err => console.error('MongoDB connection error:', err));

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Booking.deleteMany({});
    await Payment.deleteMany({});
    await Feedback.deleteMany({});

    console.log('Cleared existing data');

    // Create Admin User
    const admin = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@musicschool.com',
      password: 'admin123',
      role: 'admin',
      phone: '555-0001',
      address: '123 Admin Street',
      city: 'Music City',
      state: 'TN',
      zipCode: '12345'
    });
    await admin.save();
    console.log('Created admin user');

    // Create Sample Instructors
    const instructor1 = new User({
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah@musicschool.com',
      password: 'instructor123',
      role: 'instructor',
      phone: '555-0002',
      address: '456 Music Avenue',
      city: 'Music City',
      state: 'TN',
      zipCode: '12346',
      specialization: ['Piano', 'Music Theory'],
      experience: 8,
      hourlyRate: 60,
      bio: 'Experienced piano instructor with 8 years of teaching experience. Specializes in classical and contemporary styles.',
      qualifications: ['Bachelor of Music', 'Certified Piano Teacher']
    });
    await instructor1.save();

    const instructor2 = new User({
      firstName: 'Michael',
      lastName: 'Davis',
      email: 'michael@musicschool.com',
      password: 'instructor123',
      role: 'instructor',
      phone: '555-0003',
      address: '789 Harmony Lane',
      city: 'Music City',
      state: 'TN',
      zipCode: '12347',
      specialization: ['Guitar', 'Bass Guitar'],
      experience: 12,
      hourlyRate: 70,
      bio: 'Professional guitarist with over 12 years of experience. Teaches all levels from beginner to advanced.',
      qualifications: ['Music Performance Degree', 'Professional Musician']
    });
    await instructor2.save();

    const instructor3 = new User({
      firstName: 'Emily',
      lastName: 'Rodriguez',
      email: 'emily@musicschool.com',
      password: 'instructor123',
      role: 'instructor',
      phone: '555-0004',
      address: '321 Melody Street',
      city: 'Music City',
      state: 'TN',
      zipCode: '12348',
      specialization: ['Violin', 'Viola'],
      experience: 6,
      hourlyRate: 55,
      bio: 'Classical violinist and experienced teacher. Passionate about helping students develop proper technique.',
      qualifications: ['Master of Music', 'Suzuki Method Certified']
    });
    await instructor3.save();

    console.log('Created instructor users');

    // Create Sample Students
    const student1 = new User({
      firstName: 'Alex',
      lastName: 'Thompson',
      email: 'alex@email.com',
      password: 'student123',
      role: 'student',
      phone: '555-1001',
      address: '111 Student Road',
      city: 'Music City',
      state: 'TN',
      zipCode: '12349',
      dateOfBirth: new Date('2005-03-15'),
      parentName: 'Jennifer Thompson',
      parentEmail: 'jennifer.thompson@email.com',
      parentPhone: '555-1002',
      emergencyContact: 'Jennifer Thompson',
      emergencyPhone: '555-1002',
      musicalExperience: 'beginner',
      preferredInstruments: ['Piano']
    });
    await student1.save();

    const student2 = new User({
      firstName: 'Emma',
      lastName: 'Wilson',
      email: 'emma@email.com',
      password: 'student123',
      role: 'student',
      phone: '555-1003',
      address: '222 Learning Lane',
      city: 'Music City',
      state: 'TN',
      zipCode: '12350',
      dateOfBirth: new Date('2008-07-22'),
      parentName: 'Robert Wilson',
      parentEmail: 'robert.wilson@email.com',
      parentPhone: '555-1004',
      emergencyContact: 'Robert Wilson',
      emergencyPhone: '555-1004',
      musicalExperience: 'intermediate',
      preferredInstruments: ['Guitar']
    });
    await student2.save();

    const student3 = new User({
      firstName: 'James',
      lastName: 'Brown',
      email: 'james@email.com',
      password: 'student123',
      role: 'student',
      phone: '555-1005',
      address: '333 Practice Place',
      city: 'Music City',
      state: 'TN',
      zipCode: '12351',
      dateOfBirth: new Date('2010-11-08'),
      parentName: 'Lisa Brown',
      parentEmail: 'lisa.brown@email.com',
      parentPhone: '555-1006',
      emergencyContact: 'Lisa Brown',
      emergencyPhone: '555-1006',
      musicalExperience: 'beginner',
      preferredInstruments: ['Violin']
    });
    await student3.save();

    console.log('Created student users');

    // Create Sample Bookings
    const booking1 = new Booking({
      student: student1._id,
      instructor: instructor1._id,
      instrument: 'Piano',
      lessonType: 'individual',
      lessonLevel: 'beginner',
      duration: 60,
      lessonDate: new Date('2024-11-15'),
      lessonTime: '10:00 AM',
      location: 'instructor-studio',
      address: '456 Music Avenue, Music City, TN',
      lessonGoals: 'Learn basic piano scales and simple songs',
      status: 'confirmed',
      totalCost: 60,
      paymentStatus: 'paid'
    });
    await booking1.save();

    const booking2 = new Booking({
      student: student2._id,
      instructor: instructor2._id,
      instrument: 'Guitar',
      lessonType: 'individual',
      lessonLevel: 'intermediate',
      duration: 45,
      lessonDate: new Date('2024-11-16'),
      lessonTime: '2:00 PM',
      location: 'online',
      meetingLink: 'https://meet.google.com/sample-link',
      lessonGoals: 'Improve fingerpicking technique and learn new chords',
      status: 'confirmed',
      totalCost: 52.50,
      paymentStatus: 'paid'
    });
    await booking2.save();

    const booking3 = new Booking({
      student: student3._id,
      instructor: instructor3._id,
      instrument: 'Violin',
      lessonType: 'individual',
      lessonLevel: 'beginner',
      duration: 30,
      lessonDate: new Date('2024-11-17'),
      lessonTime: '4:00 PM',
      location: 'student-home',
      address: '333 Practice Place, Music City, TN',
      lessonGoals: 'Introduction to violin basics and proper posture',
      status: 'pending',
      totalCost: 27.50,
      paymentStatus: 'pending'
    });
    await booking3.save();

    console.log('Created sample bookings');

    // Create Sample Payments
    const payment1 = new Payment({
      booking: booking1._id,
      student: student1._id,
      instructor: instructor1._id,
      amount: 60,
      totalAmount: 60,
      paymentMethod: 'credit-card',
      transactionId: 'TXN-001-SAMPLE',
      status: 'completed',
      dueDate: new Date('2024-11-15'),
      cardLastFour: '4242',
      cardType: 'visa'
    });
    await payment1.save();

    const payment2 = new Payment({
      booking: booking2._id,
      student: student2._id,
      instructor: instructor2._id,
      amount: 52.50,
      totalAmount: 52.50,
      paymentMethod: 'paypal',
      transactionId: 'TXN-002-SAMPLE',
      status: 'completed',
      dueDate: new Date('2024-11-16')
    });
    await payment2.save();

    console.log('Created sample payments');

    // Create Sample Feedback
    const feedback1 = new Feedback({
      booking: booking1._id,
      student: student1._id,
      instructor: instructor1._id,
      feedbackType: 'student-to-instructor',
      lessonDate: booking1.lessonDate,
      overallRating: 5,
      teachingQuality: 5,
      communication: 5,
      punctuality: 5,
      preparation: 5,
      engagement: 5,
      whatWorkedWell: 'Sarah was very patient and explained concepts clearly. The lesson was well-structured.',
      areasForImprovement: 'Maybe provide some sheet music for practice between lessons.',
      lessonObjectivesMet: true,
      technicalProgress: 'good',
      wouldRecommend: true,
      likelyToContinue: true,
      submittedBy: student1._id,
      status: 'submitted'
    });
    await feedback1.save();

    console.log('Created sample feedback');

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Sample Login Credentials:');
    console.log('Admin: admin@musicschool.com / admin123');
    console.log('Instructors: sarah@musicschool.com / instructor123');
    console.log('            michael@musicschool.com / instructor123');
    console.log('            emily@musicschool.com / instructor123');
    console.log('Students: alex@email.com / student123');
    console.log('         emma@email.com / student123');
    console.log('         james@email.com / student123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();