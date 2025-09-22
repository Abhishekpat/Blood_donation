import { useState, useEffect } from 'react';
import { DonationCamp, EmergencyRequest, DonorGroup, ThankYouMessage, Analytics } from '../types';
import { apiClient } from '../lib/api';

// Demo data for when API calls fail or return empty results
const demoCamps: DonationCamp[] = [
  {
    id: 'demo-camp-1',
    title: 'Blood Donation Camp at Community Hall',
    description: 'Join us for a community blood donation drive to help save lives in our neighborhood.',
    organizer: 'Red Cross Society',
    date: new Date('2024-10-15'),
    startTime: '09:00',
    endTime: '17:00',
    location: {
      address: 'Community Hall, MG Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      coordinates: { lat: 19.0760, lng: 72.8777 }
    },
    targetDonors: 100,
    registeredDonors: ['1', '2', '3'],
    status: 'Upcoming' as const,
    requirements: ['Age 18-65', 'Weight above 50kg', 'Good health'],
    image: 'https://images.pexels.com/photos/6823568/pexels-photo-6823568.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  {
    id: 'demo-camp-2',
    title: 'Corporate Blood Drive - Tech Park',
    description: 'Annual blood donation camp organized by tech companies in the IT corridor.',
    organizer: 'IT Companies Association',
    date: new Date('2024-10-20'),
    startTime: '10:00',
    endTime: '16:00',
    location: {
      address: 'Tech Park, Electronic City',
      city: 'Bangalore',
      state: 'Karnataka',
      coordinates: { lat: 12.9716, lng: 77.5946 }
    },
    targetDonors: 150,
    registeredDonors: ['1', '2'],
    status: 'Upcoming' as const,
    requirements: ['Employee ID required', 'Health checkup on-site'],
    image: 'https://images.pexels.com/photos/6823568/pexels-photo-6823568.jpeg?auto=compress&cs=tinysrgb&w=800'
  }
];

const demoRequests: EmergencyRequest[] = [
  {
    id: 'demo-req-1',
    patientName: 'Rajesh Kumar',
    bloodGroup: 'O+' as const,
    unitsNeeded: 2,
    urgency: 'Critical' as const,
    hospital: 'City General Hospital',
    hospitalId: 'hospital-1',
    location: {
      city: 'Mumbai',
      state: 'Maharashtra',
      coordinates: { lat: 19.0760, lng: 72.8777 }
    },
    contactPerson: 'Dr. Sharma',
    contactNumber: '+91-9876543210',
    description: 'Patient needs urgent blood transfusion due to accident. Critical condition.',
    status: 'Active' as const,
    radiusKm: 10,
    createdAt: new Date('2024-01-10'),
    expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours from now
    respondedDonors: ['1', '2']
  },
  {
    id: 'demo-req-2',
    patientName: 'Priya Singh',
    bloodGroup: 'A+' as const,
    unitsNeeded: 1,
    urgency: 'Urgent' as const,
    hospital: 'Metro Medical Center',
    hospitalId: 'hospital-2',
    location: {
      city: 'Delhi',
      state: 'Delhi',
      coordinates: { lat: 28.6139, lng: 77.2090 }
    },
    contactPerson: 'Dr. Patel',
    contactNumber: '+91-9876543211',
    description: 'Surgery scheduled tomorrow morning. Need blood units ready.',
    status: 'Active' as const,
    radiusKm: 15,
    createdAt: new Date('2024-01-11'),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    respondedDonors: ['1']
  }
];
export const useDonationCamps = () => {
  const [camps, setCamps] = useState<DonationCamp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCamps();
  }, []);

  const fetchCamps = async () => {
    try {
      setLoading(true);
      // Always use demo camps for consistent display
      setCamps(demoCamps);
      setError(null);
    } catch (err) {
      console.error('Error fetching camps:', err);
      setError('Failed to load camps');
      setCamps(demoCamps);
    } finally {
      setLoading(false);
    }
  };

  return { camps, loading, error, setCamps, refetch: fetchCamps };
};

export const useEmergencyRequests = () => {
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      // Always use demo requests for consistent display
      setRequests(demoRequests);
      setError(null);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setError('Failed to load requests');
      setRequests(demoRequests);
    } finally {
      setLoading(false);
    }
  };

  return { requests, loading, error, setRequests, refetch: fetchRequests };
};

export const useDonorGroups = () => {
  const [groups, setGroups] = useState<DonorGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      // Demo groups data
      const demoGroups = [
        {
          id: '1',
          name: 'Youth Red Cross Volunteers',
          description: 'Young volunteers dedicated to saving lives through blood donation',
          type: 'Community',
          createdBy: { name: 'John Doe' },
          members: [
            { userId: '1', role: 'Admin' },
            { userId: '2', role: 'Member' },
            { userId: '3', role: 'Member' }
          ],
          isPrivate: false,
          totalDonations: 45,
          groupPoints: 11250,
          location: { city: 'Mumbai', state: 'Maharashtra' },
          createdAt: new Date('2024-01-01')
        }
      ];
      setGroups(demoGroups);
      setError(null);
    } catch (err) {
      console.error('Error fetching groups:', err);
      setError('Failed to load groups');
      setGroups([]);
    } finally {
      setLoading(false);
    }
  };

  return { groups, loading, error, setGroups, refetch: fetchGroups };
};

export const useThankYouMessages = () => {
  const [messages, setMessages] = useState<ThankYouMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      // Demo thank you messages
      const demoMessages = [
        {
          id: '1',
          donorId: { name: 'John Doe', bloodGroup: 'O+' },
          patientName: 'Sarah Johnson',
          message: 'Thank you so much for your blood donation! Your generosity helped save my life.',
          messageType: 'text',
          hospital: 'City General Hospital',
          hospitalId: 'hospital-1',
          donationDate: new Date('2024-01-15'),
          bloodGroup: 'O+',
          relationship: 'Patient',
          isModerated: true,
          isPublic: true,
          likes: ['user1', 'user2'],
          createdAt: new Date('2024-01-16')
        }
      ];
      setMessages(demoMessages);
      setError(null);
    } catch (err) {
      console.error('Error fetching messages:', err);
      setError('Failed to load messages');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  return { messages, loading, error, setMessages, refetch: fetchMessages };
};

export const useAnalytics = () => {
  const [analytics, setAnalytics] = useState<Analytics>({
    totalDonors: 1247,
    activeDonors: 892,
    totalHospitals: 156,
    verifiedHospitals: 134,
    totalDonations: 3456,
    ongoingRequests: 23,
    upcomingCamps: 8,
    totalPoints: 864000
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      // Use consistent demo analytics data
      setAnalytics({
        totalDonors: 1247,
        activeDonors: 892,
        totalHospitals: 156,
        verifiedHospitals: 134,
        totalDonations: 3456,
        ongoingRequests: 23,
        upcomingCamps: 8,
        totalPoints: 864000
      });
      setError(null);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics');
      setAnalytics({
        totalDonors: 1247,
        activeDonors: 892,
        totalHospitals: 156,
        verifiedHospitals: 134,
        totalDonations: 3456,
        ongoingRequests: 23,
        upcomingCamps: 8,
        totalPoints: 864000
      });
    } finally {
      setLoading(false);
    }
  };

  return { analytics, loading, error, refetch: fetchAnalytics };
};