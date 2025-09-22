const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Hospital = require('./models/Hospital');
const DonationCamp = require('./models/DonationCamp');
const EmergencyRequest = require('./models/EmergencyRequest');
const DonorGroup = require('./models/DonorGroup');
const ThankYouMessage = require('./models/ThankYouMessage');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bloodlink');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Hospital.deleteMany({});
    await DonationCamp.deleteMany({});
    await EmergencyRequest.deleteMany({});
    await DonorGroup.deleteMany({});
    await ThankYouMessage.deleteMany({});
    console.log('Cleared existing data');

    // Create demo users (donors)
    const demoUsers = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: await bcrypt.hash('password', 12),
        age: 28,
        gender: 'Male',
        bloodGroup: 'O+',
        address: 'MG Road, Mumbai, Maharashtra, 400001',
        lat: 19.0760,
        lng: 72.8777,
        contact: '+91-9876543210',
        diseases: '',
        userType: 'donor',
        availabilityStatus: 'Available',
        points: 1250,
        rank: 'Silver Donor',
        location: {
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          coordinates: { lat: 19.0760, lng: 72.8777 }
        },
        donationHistory: [
          {
            date: new Date('2024-01-15'),
            hospital: 'City General Hospital',
            hospitalId: new mongoose.Types.ObjectId(),
            bloodGroup: 'O+',
            unitsContributed: 1,
            pointsEarned: 250,
            verified: true
          },
          {
            date: new Date('2024-04-20'),
            hospital: 'Metro Medical Center',
            hospitalId: new mongoose.Types.ObjectId(),
            bloodGroup: 'O+',
            unitsContributed: 1,
            pointsEarned: 250,
            verified: true
          }
        ],
        badges: [
          {
            name: 'First Donation',
            description: 'Completed your first blood donation',
            icon: 'award',
            color: 'bg-yellow-500',
            requirements: '1 donation'
          }
        ]
      },
      {
        name: 'Priya Sharma',
        email: 'priya@example.com',
        password: await bcrypt.hash('password', 12),
        age: 25,
        gender: 'Female',
        bloodGroup: 'A+',
        address: 'Connaught Place, Delhi, Delhi, 110001',
        lat: 28.6139,
        lng: 77.2090,
        contact: '+91-9876543211',
        diseases: '',
        userType: 'donor',
        availabilityStatus: 'Available',
        points: 2000,
        rank: 'Gold Donor',
        location: {
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110001',
          coordinates: { lat: 28.6139, lng: 77.2090 }
        },
        donationHistory: [
          {
            date: new Date('2023-12-10'),
            hospital: 'AIIMS Delhi',
            hospitalId: new mongoose.Types.ObjectId(),
            bloodGroup: 'A+',
            unitsContributed: 1,
            pointsEarned: 250,
            verified: true
          }
        ],
        badges: [
          {
            name: 'First Donation',
            description: 'Completed your first blood donation',
            icon: 'award',
            color: 'bg-yellow-500',
            requirements: '1 donation'
          },
          {
            name: 'Life Saver',
            description: 'Saved 5 lives through donations',
            icon: 'heart',
            color: 'bg-red-500',
            requirements: '5 donations'
          }
        ]
      },
      {
        name: 'Mike Wilson',
        email: 'mike@example.com',
        password: await bcrypt.hash('password', 12),
        age: 32,
        gender: 'Male',
        bloodGroup: 'B+',
        address: 'Electronic City, Bangalore, Karnataka, 560100',
        lat: 12.9716,
        lng: 77.5946,
        contact: '+91-9876543212',
        diseases: '',
        userType: 'donor',
        availabilityStatus: 'Available',
        points: 750,
        rank: 'Bronze Donor',
        location: {
          city: 'Bangalore',
          state: 'Karnataka',
          pincode: '560100',
          coordinates: { lat: 12.9716, lng: 77.5946 }
        }
      }
    ];

    const createdUsers = await User.insertMany(demoUsers);
    console.log('Created demo users');

    // Create demo hospitals
    const demoHospitals = [
      {
        name: 'Dr. Rajesh Kumar',
        email: 'admin@citygeneral.com',
        password: await bcrypt.hash('password', 12),
        hospitalName: 'City General Hospital',
        registrationNumber: 'CGH001',
        hospitalType: 'Government',
        address: 'Central Mumbai, Mumbai, Maharashtra, 400001',
        lat: 19.0760,
        lng: 72.8777,
        contact: '+91-22-12345678',
        capacity: 500,
        specializations: ['Cardiology', 'Neurology', 'Emergency Medicine'],
        verificationStatus: 'Verified',
        isVerified: true,
        location: {
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          address: 'Central Mumbai, Mumbai, Maharashtra, 400001',
          coordinates: { lat: 19.0760, lng: 72.8777 }
        }
      },
      {
        name: 'Dr. Sarah Patel',
        email: 'admin@metromedical.com',
        password: await bcrypt.hash('password', 12),
        hospitalName: 'Metro Medical Center',
        registrationNumber: 'MMC002',
        hospitalType: 'Private',
        address: 'Sector 18, Noida, Delhi, 201301',
        lat: 28.6139,
        lng: 77.2090,
        contact: '+91-11-87654321',
        capacity: 300,
        specializations: ['Oncology', 'Orthopedics', 'Pediatrics'],
        verificationStatus: 'Verified',
        isVerified: true,
        location: {
          city: 'Delhi',
          state: 'Delhi',
          pincode: '201301',
          address: 'Sector 18, Noida, Delhi, 201301',
          coordinates: { lat: 28.6139, lng: 77.2090 }
        }
      }
    ];

    const createdHospitals = await Hospital.insertMany(demoHospitals);
    console.log('Created demo hospitals');

    // Create demo donation camps
    const demoCamps = [
      {
        title: 'Blood Donation Camp at Community Hall',
        description: 'Join us for a community blood donation drive to help save lives in our neighborhood.',
        organizer: 'Red Cross Society',
        organizerId: createdHospitals[0]._id,
        date: new Date('2024-12-15'),
        startTime: '09:00',
        endTime: '17:00',
        location: {
          address: 'Community Hall, MG Road, Mumbai, Maharashtra, 400001',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          coordinates: { lat: 19.0760, lng: 72.8777 }
        },
        targetDonors: 100,
        registeredDonors: [],
        status: 'Upcoming',
        requirements: ['Age 18-65', 'Weight above 50kg', 'Good health'],
        contactPerson: 'Dr. Rajesh Kumar',
        contactNumber: '+91-22-12345678',
        bloodGroupsNeeded: ['O+', 'A+', 'B+', 'AB+'],
        facilities: ['Free health checkup', 'Refreshments', 'Certificate']
      },
      {
        title: 'Corporate Blood Drive - Tech Park',
        description: 'Annual blood donation camp organized by tech companies in the IT corridor.',
        organizer: 'IT Companies Association',
        organizerId: createdHospitals[1]._id,
        date: new Date('2024-12-20'),
        startTime: '10:00',
        endTime: '16:00',
        location: {
          address: 'Tech Park, Electronic City, Bangalore, Karnataka, 560100',
          city: 'Bangalore',
          state: 'Karnataka',
          pincode: '560100',
          coordinates: { lat: 12.9716, lng: 77.5946 }
        },
        targetDonors: 150,
        registeredDonors: [],
        status: 'Upcoming',
        requirements: ['Employee ID required', 'Health checkup on-site'],
        contactPerson: 'Dr. Sarah Patel',
        contactNumber: '+91-11-87654321',
        bloodGroupsNeeded: ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'],
        facilities: ['On-site medical team', 'Lunch provided', 'Transportation']
      }
    ];

    await DonationCamp.insertMany(demoCamps);
    console.log('Created demo donation camps');

    // Create demo emergency requests
    const demoRequests = [
      {
        patientName: 'Rajesh Kumar',
        bloodGroup: 'O+',
        unitsNeeded: 2,
        urgency: 'Critical',
        hospital: 'City General Hospital',
        hospitalId: createdHospitals[0]._id,
        location: {
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          coordinates: { lat: 19.0760, lng: 72.8777 }
        },
        contactPerson: 'Dr. Sharma',
        contactNumber: '+91-9876543210',
        description: 'Patient needs urgent blood transfusion due to accident. Critical condition.',
        status: 'Active',
        radiusKm: 10,
        expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours from now
        respondedDonors: [],
        priority: 5
      },
      {
        patientName: 'Priya Singh',
        bloodGroup: 'A+',
        unitsNeeded: 1,
        urgency: 'Urgent',
        hospital: 'Metro Medical Center',
        hospitalId: createdHospitals[1]._id,
        location: {
          city: 'Delhi',
          state: 'Delhi',
          pincode: '201301',
          coordinates: { lat: 28.6139, lng: 77.2090 }
        },
        contactPerson: 'Dr. Patel',
        contactNumber: '+91-9876543211',
        description: 'Surgery scheduled tomorrow morning. Need blood units ready.',
        status: 'Active',
        radiusKm: 15,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
        respondedDonors: [],
        priority: 3
      }
    ];

    await EmergencyRequest.insertMany(demoRequests);
    console.log('Created demo emergency requests');

    // Create demo donor groups
    const demoGroups = [
      {
        name: 'Youth Red Cross Volunteers',
        description: 'Young volunteers dedicated to saving lives through blood donation',
        type: 'Community',
        createdBy: createdUsers[0]._id,
        members: [
          { userId: createdUsers[0]._id, role: 'Admin' },
          { userId: createdUsers[1]._id, role: 'Member' },
          { userId: createdUsers[2]._id, role: 'Member' }
        ],
        isPrivate: false,
        totalDonations: 45,
        groupPoints: 11250,
        location: { city: 'Mumbai', state: 'Maharashtra' },
        activities: [
          {
            type: 'Member Joined',
            description: 'New member joined the group',
            userId: createdUsers[1]._id,
            createdAt: new Date('2024-01-10')
          }
        ]
      },
      {
        name: 'Tech Company Blood Heroes',
        description: 'IT professionals coming together to donate blood regularly',
        type: 'Office',
        createdBy: createdUsers[1]._id,
        members: [
          { userId: createdUsers[1]._id, role: 'Admin' },
          { userId: createdUsers[2]._id, role: 'Member' }
        ],
        isPrivate: false,
        totalDonations: 28,
        groupPoints: 7000,
        location: { city: 'Bangalore', state: 'Karnataka' }
      }
    ];

    await DonorGroup.insertMany(demoGroups);
    console.log('Created demo donor groups');

    // Create admin user as specified in requirements
    const adminUser = new User({
      name: 'System Administrator',
      email: 'admin@bloodlink.com',
      password: await bcrypt.hash('admin123', 12), // Using admin123 as specified
      bloodGroup: 'O+',
      address: 'Admin Office, Mumbai, Maharashtra, 400001',
      lat: 19.0760,
      lng: 72.8777,
      userType: 'admin',
      availabilityStatus: 'Not Available',
      location: {
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        coordinates: { lat: 19.0760, lng: 72.8777 }
      }
    });

    await adminUser.save();
    console.log('Created admin user');

    // Create demo thank you messages
    const demoMessages = [
      {
        donorId: createdUsers[0]._id,
        patientName: 'Sarah Johnson',
        message: 'Thank you so much for your blood donation! Your generosity helped save my life during my emergency surgery. I am forever grateful to you and your kind heart. May God bless you always!',
        messageType: 'text',
        hospital: 'City General Hospital',
        hospitalId: createdHospitals[0]._id,
        donationDate: new Date('2024-01-15'),
        bloodGroup: 'O+',
        relationship: 'Patient',
        isModerated: true,
        isPublic: true,
        likes: [createdUsers[1]._id, createdUsers[2]._id]
      },
      {
        donorId: createdUsers[1]._id,
        patientName: 'Little Emma',
        message: 'Thank you for being an angel! Your blood donation helped our 5-year-old daughter during her treatment. She is now healthy and playing again. You gave us hope when we needed it most.',
        messageType: 'text',
        hospital: 'Metro Medical Center',
        hospitalId: createdHospitals[1]._id,
        donationDate: new Date('2023-12-10'),
        bloodGroup: 'A+',
        relationship: 'Family Member',
        isModerated: true,
        isPublic: true,
        likes: [createdUsers[0]._id, createdUsers[2]._id]
      }
    ];

    await ThankYouMessage.insertMany(demoMessages);
    console.log('Created demo thank you messages');

    console.log('✅ Seed data created successfully!');
    console.log('\nDemo Credentials:');
    console.log('Donor: john@example.com / password');
    console.log('Donor: priya@example.com / password');
    console.log('Hospital: admin@citygeneral.com / password');
    console.log('Admin: admin@bloodlink.com / admin123'); // Updated as per requirements

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the seed function
seedData();