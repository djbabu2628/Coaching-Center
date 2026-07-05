/* ============================================================
   BSA Backend — Database Seeder
   Seeds initial data from SiteConfig into MongoDB
   Run: npm run seed
   ============================================================ */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const env = require('../config/env');

// Models
const Admin = require('../models/Admin');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Result = require('../models/Result');
const Gallery = require('../models/Gallery');
const Testimonial = require('../models/Testimonial');
const Faq = require('../models/Faq');
const Notice = require('../models/Notice');
const Settings = require('../models/Settings');

// ─── Default Seed Data (from original SiteConfig) ───

const seedCourses = [
  { name: '10th Board (SSC)', description: 'Comprehensive coaching for SSC Maharashtra Board with conceptual clarity, regular tests and personal attention to each student.', subjects: ['Mathematics', 'Science', 'English', 'Social Science'], duration: '1 Year', fee: 'Contact for details', icon: 'school', featured: true, order: 0 },
  { name: '12th Board (HSC)', description: 'In-depth HSC Science preparation covering Physics, Chemistry, Mathematics and Biology with board exam strategies.', subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology'], duration: '1 Year', fee: 'Contact for details', icon: 'science', featured: true, order: 1 },
  { name: 'NEET Preparation', description: 'Targeted coaching for NEET with focus on NCERT mastery, problem-solving speed and regular mock tests modeled on actual exam pattern.', subjects: ['Physics', 'Chemistry', 'Biology'], duration: '1-2 Years', fee: 'Contact for details', icon: 'biotech', featured: true, order: 2 },
  { name: 'MHT-CET', description: 'Specialized MHT-CET coaching with extensive practice sets, shortcut techniques and time management strategies.', subjects: ['Physics', 'Chemistry', 'Mathematics'], duration: '1 Year', fee: 'Contact for details', icon: 'engineering', featured: true, order: 3 },
  { name: 'JEE (Main + Advanced)', description: 'Rigorous IIT-JEE preparation building strong fundamentals and advanced problem-solving skills for top engineering admissions.', subjects: ['Physics', 'Chemistry', 'Mathematics'], duration: '1-2 Years', fee: 'Contact for details', icon: 'rocket_launch', featured: false, order: 4 },
  { name: 'BE / Polytechnic', description: 'Specialized coaching for engineering and polytechnic students with subject-wise doubt clearing sessions and exam strategies.', subjects: ['Engineering Subjects'], duration: 'Semester-wise', fee: 'Contact for details', icon: 'precision_manufacturing', featured: false, order: 5 },
];

const seedFaculty = [
  { name: 'Bhande Sir', subject: 'Physics', experience: '18+ Years', bio: 'Founder & Director of BSA. Known for his engaging teaching methodology and deep subject expertise in Physics.', photo: '', social: { youtube: 'https://youtube.com/@bhandesirsacademy' }, order: 0 },
  { name: 'Faculty Member', subject: 'Chemistry', experience: '10+ Years', bio: 'Expert Chemistry educator specializing in Organic and Inorganic Chemistry with innovative teaching methods.', photo: '', social: {}, order: 1 },
  { name: 'Faculty Member', subject: 'Mathematics', experience: '12+ Years', bio: 'Dedicated Mathematics teacher helping students develop problem-solving skills and mathematical intuition.', photo: '', social: {}, order: 2 },
  { name: 'Faculty Member', subject: 'Biology', experience: '8+ Years', bio: 'Passionate Biology educator making complex concepts easy to understand through visual learning techniques.', photo: '', social: {}, order: 3 },
];

const seedResults = [
  { name: 'Student 1', course: 'NEET', marks: '680/720', percentage: 94.4, rank: 'AIR 450', year: 2025, description: 'Secured admission in top medical college', photo: '' },
  { name: 'Student 2', course: '12th Board', marks: '548/600', percentage: 91.3, rank: 'District Topper', year: 2025, description: 'School first in Science stream', photo: '' },
  { name: 'Student 3', course: 'MHT-CET', marks: '156/200', percentage: 78, rank: '99.2 percentile', year: 2024, description: 'Selected in COEP Pune', photo: '' },
  { name: 'Student 4', course: 'JEE', marks: '245/300', percentage: 81.7, rank: 'AIR 5200', year: 2024, description: 'Secured NIT admission', photo: '' },
  { name: 'Student 5', course: '10th Board', marks: '475/500', percentage: 95, rank: 'City Rank 3', year: 2025, description: 'Scored perfect 100 in Mathematics', photo: '' },
  { name: 'Student 6', course: 'NEET', marks: '650/720', percentage: 90.3, rank: 'AIR 1200', year: 2024, description: 'Top performer in Biology', photo: '' },
];

const seedTestimonials = [
  { name: 'Student Name', course: 'NEET', year: 2025, rating: 5, text: 'BSA helped me crack NEET with excellent guidance and study material. The regular testing pattern really boosted my confidence.', photo: '' },
  { name: 'Student Name', course: '12th Board', year: 2025, rating: 5, text: "Amazing teaching methodology! The faculty at BSA truly cares about each student's progress. I scored above 90% in my boards.", photo: '' },
  { name: 'Student Name', course: 'MHT-CET', year: 2024, rating: 5, text: 'The structured approach and mock tests at BSA were instrumental in my MHT-CET success. Highly recommended!', photo: '' },
];

const seedFaqs = [
  { question: 'What courses does BSA offer?', answer: 'BSA offers coaching for 10th Board (SSC), 12th Board (HSC), NEET, MHT-CET, JEE (Main + Advanced) and BE/Polytechnic examinations.', order: 0 },
  { question: 'What are the class timings?', answer: 'BSA operates from 6:00 AM to 10:00 PM. Specific batch timings vary by course. Contact us for the detailed schedule.', order: 1 },
  { question: 'Does BSA provide online classes?', answer: 'Yes! BSA has a dedicated mobile app available on Google Play Store where students can access video lectures, e-books, notes, live classes and online mock tests.', order: 2 },
  { question: 'What is the batch size?', answer: 'We maintain small batch sizes to ensure personalized attention and effective learning for every student.', order: 3 },
  { question: 'How can I enroll?', answer: 'You can visit our institute at Rathi Nagar, Gadge Nagar, Amravati or call us at +91 97665 77526 / +91 85112 77344 to enquire about admissions.', order: 4 },
  { question: 'Does BSA provide study material?', answer: 'Yes, BSA provides comprehensive study material including well-researched notes, question banks, previous year papers and practice sets.', order: 5 },
];

const seedNotices = [
  { text: '🎉 Admissions Open for 2025-26 Batch! Enroll Now.', active: true, date: '2025-06-01' },
  { text: '📢 New MHT-CET Crash Course Starting July 2025.', active: true, date: '2025-06-15' },
];

const seedSettings = {
  _key: 'main',
  institute: {
    name: "BHANDE Sir's ACADEMY",
    shortName: 'BSA',
    tagline: 'Shaping Futures Since 2008',
    description: "One of Amravati's most trusted coaching institutes, providing quality education for 10th, 12th Board Exams, NEET, MHT-CET, JEE and BE/Polytechnic since 2008.",
    established: 2008,
    phone1: '+91 97665 77526',
    phone2: '+91 85112 77344',
    email: 'bhandesirsacademy@gmail.com',
    address: 'Near Ekta Mahila Mandal Ground, Rathi Nagar, Gadge Nagar, Amravati – 444604',
    city: 'Amravati',
    state: 'Maharashtra',
    pincode: '444604',
    googleRating: 4.9,
    totalReviews: 520,
    hours: '6:00 AM – 10:00 PM',
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3721.123456789!2d77.7523!3d20.9320!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sAmravati!5e0!3m2!1sen!4v1234567890',
    logo: '',
    heroImage: '',
  },
  social: {
    youtube: 'https://youtube.com/@bhandesirsacademy',
    instagram: '',
    facebook: '',
    twitter: '',
    whatsapp: 'https://wa.me/919766577526',
    playStore: 'https://play.google.com/store/apps/details?id=com.bhandesiracademy',
  },
  seo: {
    title: "BHANDE Sir's ACADEMY (BSA) — Top Coaching Institute in Amravati",
    description: "BSA is Amravati's leading coaching institute for 10th, 12th Board, NEET, MHT-CET, JEE & Polytechnic. 4.9★ Google rated. Est. 2008.",
    keywords: 'BSA, BHANDE Sir Academy, coaching institute Amravati, NEET coaching, MHT-CET, JEE, 10th 12th board, Amravati classes',
    ogImage: '',
  },
  hero: {
    title: 'Your Future Begins Here',
    subtitle: "Amravati's most trusted coaching institute — guiding thousands of students to academic excellence since 2008.",
    cta1Text: 'Explore Courses',
    cta1Link: '#courses',
    cta2Text: 'Get In Touch',
    cta2Link: '#contact',
    stats: [
      { label: 'Years of Excellence', value: 18, suffix: '+' },
      { label: 'Students Coached', value: 15000, suffix: '+' },
      { label: 'Google Rating', value: 4.9, suffix: '★' },
      { label: 'Success Rate', value: 95, suffix: '%' },
    ],
  },
  theme: {
    primary: '#0A1628',
    primaryLight: '#1B2D4F',
    secondary: '#3A6EA5',
    secondaryLight: '#6B9BD2',
    accent: '#D4A843',
    accentLight: '#E8C97A',
  },
  facilities: [
    { icon: 'smart_display', title: 'Smart Classrooms', description: 'Projector-equipped AC classrooms with digital learning tools' },
    { icon: 'quiz', title: 'Regular Testing', description: 'Weekly tests, mock exams and detailed performance analysis' },
    { icon: 'menu_book', title: 'Study Material', description: 'Well-researched notes, question banks and practice papers' },
    { icon: 'groups', title: 'Small Batch Size', description: 'Limited students per batch for personalized attention' },
    { icon: 'psychology', title: 'Doubt Sessions', description: 'Dedicated doubt-clearing sessions with faculty' },
    { icon: 'devices', title: 'Online Classes', description: 'Access video lectures, e-books and live classes via BSA app' },
    { icon: 'emoji_events', title: 'Result-Oriented', description: 'Focused approach yielding consistent top results year after year' },
    { icon: 'support_agent', title: 'Parent Connect', description: 'Regular parent-teacher meetings and progress updates' },
  ],
};

// ─── Run Seeder ───────────────────────────────

async function seed() {
  if (!env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is not set. Cannot seed database.');
    console.log('   Set MONGODB_URI in your .env file first.');
    process.exit(1);
  }

  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑  Clearing existing data...');
    await Promise.all([
      Admin.deleteMany({}),
      Course.deleteMany({}),
      Faculty.deleteMany({}),
      Result.deleteMany({}),
      Gallery.deleteMany({}),
      Testimonial.deleteMany({}),
      Faq.deleteMany({}),
      Notice.deleteMany({}),
      Settings.deleteMany({}),
    ]);

    // Seed admin
    console.log('👤 Creating admin user...');
    await Admin.create({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
      name: 'Admin',
    });

    // Seed data
    console.log('📦 Seeding data...');
    await Course.insertMany(seedCourses);
    await Faculty.insertMany(seedFaculty);
    await Result.insertMany(seedResults);
    await Testimonial.insertMany(seedTestimonials);
    await Faq.insertMany(seedFaqs);
    await Notice.insertMany(seedNotices);
    await Settings.create(seedSettings);

    console.log('\n✅ Database seeded successfully!');
    console.log(`   Admin: ${env.ADMIN_EMAIL}`);
    console.log(`   Password: ${env.ADMIN_PASSWORD}`);
    console.log(`   Courses: ${seedCourses.length}`);
    console.log(`   Faculty: ${seedFaculty.length}`);
    console.log(`   Results: ${seedResults.length}`);
    console.log(`   Testimonials: ${seedTestimonials.length}`);
    console.log(`   FAQs: ${seedFaqs.length}`);
    console.log(`   Notices: ${seedNotices.length}\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
}

seed();
