/**
 * Idempotent doctor seed. Run with: node scripts/seedDoctors.js
 *
 * Inserts each doctor only if a matching (name + hospital) is not already
 * present, so re-running is safe and won't double the directory.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

// Weekday availability template (Mon-Fri morning + evening)
const standardMonFri = [
  { dayOfWeek: 1, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 2, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 3, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 4, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 5, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 1, startTime: '17:00', endTime: '20:00' },
  { dayOfWeek: 3, startTime: '17:00', endTime: '20:00' },
  { dayOfWeek: 5, startTime: '17:00', endTime: '20:00' },
];

const eveningOnly = [
  { dayOfWeek: 1, startTime: '17:00', endTime: '21:00' },
  { dayOfWeek: 2, startTime: '17:00', endTime: '21:00' },
  { dayOfWeek: 3, startTime: '17:00', endTime: '21:00' },
  { dayOfWeek: 4, startTime: '17:00', endTime: '21:00' },
  { dayOfWeek: 5, startTime: '17:00', endTime: '21:00' },
  { dayOfWeek: 6, startTime: '10:00', endTime: '14:00' },
];

const weekendIncluded = [
  { dayOfWeek: 1, startTime: '10:00', endTime: '14:00' },
  { dayOfWeek: 3, startTime: '10:00', endTime: '14:00' },
  { dayOfWeek: 5, startTime: '10:00', endTime: '14:00' },
  { dayOfWeek: 6, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 0, startTime: '09:00', endTime: '13:00' },
];

const DOCTORS = [
  // --- General physician (3) ---
  {
    name: 'Anjali Mehra',
    specialty: 'general-physician',
    qualifications: ['MBBS', 'MD (Internal Medicine)'],
    hospital: 'Apollo Hospitals',
    city: 'Bengaluru',
    yearsExperience: 14,
    consultationFee: 700,
    rating: 4.8,
    reviewCount: 312,
    languages: ['English', 'Hindi', 'Kannada'],
    bio: 'Family physician with focus on preventive care, lifestyle medicine and chronic disease management.',
    modes: ['in-person', 'virtual'],
    availability: standardMonFri,
    slotDurationMinutes: 20,
  },
  {
    name: 'Rohit Sharma',
    specialty: 'general-physician',
    qualifications: ['MBBS', 'DNB (Family Medicine)'],
    hospital: 'Fortis Healthcare',
    city: 'Mumbai',
    yearsExperience: 10,
    consultationFee: 600,
    rating: 4.6,
    reviewCount: 198,
    languages: ['English', 'Hindi', 'Marathi'],
    bio: 'General physician comfortable across acute illness, vaccinations, and routine checkups.',
    modes: ['in-person', 'virtual'],
    availability: weekendIncluded,
    slotDurationMinutes: 20,
  },
  {
    name: 'Priya Iyer',
    specialty: 'general-physician',
    qualifications: ['MBBS', 'DGO'],
    hospital: 'Manipal Hospital',
    city: 'Bengaluru',
    yearsExperience: 8,
    consultationFee: 500,
    rating: 4.4,
    reviewCount: 142,
    languages: ['English', 'Tamil', 'Hindi'],
    modes: ['virtual'],
    availability: eveningOnly,
    slotDurationMinutes: 15,
  },

  // --- Cardiology (3) ---
  {
    name: 'Vivek Bhatia',
    specialty: 'cardiology',
    qualifications: ['MBBS', 'MD (Medicine)', 'DM (Cardiology)'],
    hospital: 'AIIMS',
    city: 'Delhi',
    yearsExperience: 22,
    consultationFee: 1500,
    rating: 4.9,
    reviewCount: 521,
    languages: ['English', 'Hindi'],
    bio: 'Interventional cardiologist. Focus areas: hypertension, coronary artery disease, post-MI care.',
    modes: ['in-person', 'virtual'],
    availability: standardMonFri,
    slotDurationMinutes: 30,
  },
  {
    name: 'Kavita Rao',
    specialty: 'cardiology',
    qualifications: ['MBBS', 'MD', 'DM (Cardiology)'],
    hospital: 'Narayana Health',
    city: 'Bengaluru',
    yearsExperience: 16,
    consultationFee: 1200,
    rating: 4.7,
    reviewCount: 287,
    languages: ['English', 'Kannada'],
    modes: ['in-person'],
    availability: standardMonFri,
    slotDurationMinutes: 30,
  },
  {
    name: 'Sandeep Kapoor',
    specialty: 'cardiology',
    qualifications: ['MBBS', 'MD', 'DM (Cardiology)'],
    hospital: 'Max Super Specialty',
    city: 'Delhi',
    yearsExperience: 19,
    consultationFee: 1300,
    rating: 4.8,
    reviewCount: 376,
    languages: ['English', 'Hindi', 'Punjabi'],
    modes: ['in-person', 'virtual'],
    availability: weekendIncluded,
    slotDurationMinutes: 30,
  },

  // --- Endocrinology / Diabetology (3) ---
  {
    name: 'Meera Krishnan',
    specialty: 'endocrinology',
    qualifications: ['MBBS', 'MD', 'DM (Endocrinology)'],
    hospital: 'Fortis Healthcare',
    city: 'Chennai',
    yearsExperience: 17,
    consultationFee: 1100,
    rating: 4.8,
    reviewCount: 412,
    languages: ['English', 'Tamil', 'Hindi'],
    bio: 'Thyroid, PCOS, and adult endocrinology. Special interest in lipid disorders.',
    modes: ['in-person', 'virtual'],
    availability: standardMonFri,
    slotDurationMinutes: 30,
  },
  {
    name: 'Arjun Reddy',
    specialty: 'diabetology',
    qualifications: ['MBBS', 'MD (Internal Medicine)', 'PG Dip Diabetology'],
    hospital: 'Apollo Sugar Clinics',
    city: 'Hyderabad',
    yearsExperience: 12,
    consultationFee: 900,
    rating: 4.7,
    reviewCount: 298,
    languages: ['English', 'Telugu', 'Hindi'],
    bio: 'Comprehensive diabetes management — Type 1, Type 2, gestational, insulin pump initiation.',
    modes: ['in-person', 'virtual'],
    availability: standardMonFri,
    slotDurationMinutes: 25,
  },
  {
    name: 'Sneha Goyal',
    specialty: 'diabetology',
    qualifications: ['MBBS', 'MD (Medicine)', 'Diploma in Diabetology'],
    hospital: 'Manipal Hospital',
    city: 'Pune',
    yearsExperience: 9,
    consultationFee: 750,
    rating: 4.5,
    reviewCount: 164,
    languages: ['English', 'Hindi', 'Marathi'],
    modes: ['virtual'],
    availability: eveningOnly,
    slotDurationMinutes: 20,
  },

  // --- Gastroenterology (2) ---
  {
    name: 'Karan Malhotra',
    specialty: 'gastroenterology',
    qualifications: ['MBBS', 'MD', 'DM (Gastroenterology)'],
    hospital: 'Medanta',
    city: 'Gurugram',
    yearsExperience: 18,
    consultationFee: 1400,
    rating: 4.8,
    reviewCount: 256,
    languages: ['English', 'Hindi'],
    modes: ['in-person'],
    availability: standardMonFri,
    slotDurationMinutes: 30,
  },
  {
    name: 'Aisha Khan',
    specialty: 'gastroenterology',
    qualifications: ['MBBS', 'DNB (Gastroenterology)'],
    hospital: 'Lilavati Hospital',
    city: 'Mumbai',
    yearsExperience: 11,
    consultationFee: 1100,
    rating: 4.6,
    reviewCount: 178,
    languages: ['English', 'Hindi', 'Marathi'],
    modes: ['in-person', 'virtual'],
    availability: standardMonFri,
    slotDurationMinutes: 30,
  },

  // --- Dermatology (2) ---
  {
    name: 'Riya Singh',
    specialty: 'dermatology',
    qualifications: ['MBBS', 'MD (Dermatology)'],
    hospital: 'Kaya Clinic',
    city: 'Bengaluru',
    yearsExperience: 8,
    consultationFee: 800,
    rating: 4.7,
    reviewCount: 421,
    languages: ['English', 'Hindi', 'Kannada'],
    bio: 'Acne, pigmentation, hair loss, and cosmetic dermatology.',
    modes: ['in-person', 'virtual'],
    availability: weekendIncluded,
    slotDurationMinutes: 20,
  },
  {
    name: 'Aditya Chopra',
    specialty: 'dermatology',
    qualifications: ['MBBS', 'MD (Dermatology)', 'Fellow AAD'],
    hospital: 'Apollo Hospitals',
    city: 'Delhi',
    yearsExperience: 14,
    consultationFee: 1000,
    rating: 4.8,
    reviewCount: 295,
    languages: ['English', 'Hindi'],
    modes: ['in-person'],
    availability: standardMonFri,
    slotDurationMinutes: 20,
  },

  // --- Orthopedics (2) ---
  {
    name: 'Suresh Patil',
    specialty: 'orthopedics',
    qualifications: ['MBBS', 'MS (Orthopedics)'],
    hospital: 'Fortis Healthcare',
    city: 'Mumbai',
    yearsExperience: 20,
    consultationFee: 1200,
    rating: 4.7,
    reviewCount: 332,
    languages: ['English', 'Hindi', 'Marathi'],
    bio: 'Joint replacement, sports injuries, spine. Conservative-first approach.',
    modes: ['in-person'],
    availability: standardMonFri,
    slotDurationMinutes: 30,
  },
  {
    name: 'Nikhil Verma',
    specialty: 'orthopedics',
    qualifications: ['MBBS', 'MS', 'Fellow Arthroscopy'],
    hospital: 'Max Super Specialty',
    city: 'Delhi',
    yearsExperience: 13,
    consultationFee: 1000,
    rating: 4.5,
    reviewCount: 187,
    languages: ['English', 'Hindi'],
    modes: ['in-person', 'virtual'],
    availability: weekendIncluded,
    slotDurationMinutes: 25,
  },

  // --- Pediatrics (2) ---
  {
    name: 'Shobha Nair',
    specialty: 'pediatrics',
    qualifications: ['MBBS', 'DCH', 'MD (Pediatrics)'],
    hospital: 'Rainbow Children Hospital',
    city: 'Hyderabad',
    yearsExperience: 15,
    consultationFee: 800,
    rating: 4.9,
    reviewCount: 489,
    languages: ['English', 'Telugu', 'Hindi', 'Malayalam'],
    bio: 'Newborn care, immunizations, growth and developmental concerns.',
    modes: ['in-person', 'virtual'],
    availability: weekendIncluded,
    slotDurationMinutes: 20,
  },
  {
    name: 'Pranav Joshi',
    specialty: 'pediatrics',
    qualifications: ['MBBS', 'MD (Pediatrics)'],
    hospital: 'Cloudnine',
    city: 'Bengaluru',
    yearsExperience: 9,
    consultationFee: 700,
    rating: 4.6,
    reviewCount: 213,
    languages: ['English', 'Hindi', 'Kannada'],
    modes: ['in-person', 'virtual'],
    availability: standardMonFri,
    slotDurationMinutes: 20,
  },

  // --- Gynecology (2) ---
  {
    name: 'Lakshmi Pillai',
    specialty: 'gynecology',
    qualifications: ['MBBS', 'MS (Obs & Gyn)'],
    hospital: 'Apollo Cradle',
    city: 'Chennai',
    yearsExperience: 18,
    consultationFee: 1100,
    rating: 4.8,
    reviewCount: 367,
    languages: ['English', 'Tamil', 'Hindi'],
    bio: 'Pregnancy care, PCOS, fertility evaluation, menopause.',
    modes: ['in-person', 'virtual'],
    availability: standardMonFri,
    slotDurationMinutes: 25,
  },
  {
    name: 'Neha Bansal',
    specialty: 'gynecology',
    qualifications: ['MBBS', 'DGO', 'DNB'],
    hospital: 'Fortis La Femme',
    city: 'Delhi',
    yearsExperience: 11,
    consultationFee: 900,
    rating: 4.6,
    reviewCount: 234,
    languages: ['English', 'Hindi', 'Punjabi'],
    modes: ['in-person', 'virtual'],
    availability: weekendIncluded,
    slotDurationMinutes: 25,
  },

  // --- Neurology (1) ---
  {
    name: 'Rajiv Menon',
    specialty: 'neurology',
    qualifications: ['MBBS', 'MD', 'DM (Neurology)'],
    hospital: 'NIMHANS',
    city: 'Bengaluru',
    yearsExperience: 21,
    consultationFee: 1500,
    rating: 4.8,
    reviewCount: 198,
    languages: ['English', 'Malayalam', 'Hindi'],
    bio: 'Stroke, epilepsy, migraine, movement disorders, dementia.',
    modes: ['in-person'],
    availability: standardMonFri,
    slotDurationMinutes: 30,
  },

  // --- Psychiatry (2) ---
  {
    name: 'Tara Banerjee',
    specialty: 'psychiatry',
    qualifications: ['MBBS', 'MD (Psychiatry)'],
    hospital: 'Fortis Healthcare',
    city: 'Kolkata',
    yearsExperience: 12,
    consultationFee: 1200,
    rating: 4.9,
    reviewCount: 412,
    languages: ['English', 'Bengali', 'Hindi'],
    bio: 'Anxiety, depression, sleep disorders, ADHD evaluation in adults.',
    modes: ['in-person', 'virtual'],
    availability: weekendIncluded,
    slotDurationMinutes: 45,
  },
  {
    name: 'Imran Sheikh',
    specialty: 'psychiatry',
    qualifications: ['MBBS', 'DPM', 'MD (Psychiatry)'],
    hospital: 'Mind Wellness Clinic',
    city: 'Mumbai',
    yearsExperience: 9,
    consultationFee: 1000,
    rating: 4.7,
    reviewCount: 287,
    languages: ['English', 'Hindi', 'Urdu', 'Marathi'],
    modes: ['virtual'],
    availability: eveningOnly,
    slotDurationMinutes: 45,
  },

  // --- ENT (1) ---
  {
    name: 'Divya Shetty',
    specialty: 'ent',
    qualifications: ['MBBS', 'MS (ENT)'],
    hospital: 'Manipal Hospital',
    city: 'Bengaluru',
    yearsExperience: 10,
    consultationFee: 700,
    rating: 4.5,
    reviewCount: 156,
    languages: ['English', 'Kannada', 'Hindi'],
    modes: ['in-person', 'virtual'],
    availability: standardMonFri,
    slotDurationMinutes: 20,
  },

  // --- Ophthalmology (1) ---
  {
    name: 'Rakesh Saxena',
    specialty: 'ophthalmology',
    qualifications: ['MBBS', 'MS (Ophthalmology)'],
    hospital: 'L V Prasad Eye Institute',
    city: 'Hyderabad',
    yearsExperience: 15,
    consultationFee: 900,
    rating: 4.8,
    reviewCount: 342,
    languages: ['English', 'Telugu', 'Hindi'],
    bio: 'Cataract, diabetic retinopathy, refractive surgery.',
    modes: ['in-person'],
    availability: standardMonFri,
    slotDurationMinutes: 20,
  },

  // --- Dentistry (1) ---
  {
    name: 'Pooja Agarwal',
    specialty: 'dentistry',
    qualifications: ['BDS', 'MDS (Conservative Dentistry)'],
    hospital: 'Clove Dental',
    city: 'Delhi',
    yearsExperience: 8,
    consultationFee: 500,
    rating: 4.6,
    reviewCount: 198,
    languages: ['English', 'Hindi'],
    modes: ['in-person'],
    availability: weekendIncluded,
    slotDurationMinutes: 30,
  },
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  let inserted = 0;
  let skipped = 0;
  for (const d of DOCTORS) {
    const exists = await Doctor.findOne({ name: d.name, hospital: d.hospital });
    if (exists) {
      skipped++;
      continue;
    }
    await Doctor.create(d);
    inserted++;
    console.log(`  + ${d.name} (${d.specialty}) at ${d.hospital}`);
  }

  console.log(`\nSeed complete. Inserted: ${inserted} · Skipped: ${skipped}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
