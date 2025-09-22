export interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  location: {
    city: string;
    state: string;
    pincode: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  contact: string;
  disease?: string;
  userType: 'donor' | 'hospital' | 'admin';
  availabilityStatus: 'Available' | 'Not Available' | 'Recently Donated';
  points: number;
  badges: Badge[];
  rank: string;
  donationHistory: DonationRecord[];
  lastDonationDate?: Date;
  createdAt: Date;
  isVerified: boolean;
}

export interface Hospital extends Omit<User, 'age' | 'gender' | 'bloodGroup' | 'disease' | 'availabilityStatus' | 'points' | 'badges' | 'rank' | 'donationHistory' | 'lastDonationDate'> {
  hospitalName: string;
  registrationNumber: string;
  hospitalType: 'Government' | 'Private' | 'NGO';
  capacity: number;
  specializations: string[];
  verificationStatus: 'Pending' | 'Verified' | 'Rejected';
  govtRegistryMatch: boolean;
}

export interface DonationCamp {
  id: string;
  title: string;
  description: string;
  organizer: string;
  date: Date;
  startTime: string;
  endTime: string;
  location: {
    address: string;
    city: string;
    state: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  targetDonors: number;
  registeredDonors: string[];
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
  requirements: string[];
  image?: string;
}

export interface EmergencyRequest {
  id: string;
  patientName: string;
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  unitsNeeded: number;
  urgency: 'Critical' | 'Urgent' | 'Moderate';
  hospital: string;
  hospitalId: string;
  location: {
    city: string;
    state: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  contactPerson: string;
  contactNumber: string;
  description: string;
  status: 'Active' | 'Fulfilled' | 'Cancelled';
  radiusKm: number;
  createdAt: Date;
  expiresAt: Date;
  respondedDonors: string[];
}

export interface DonorGroup {
  id: string;
  name: string;
  description: string;
  type: 'Family' | 'Office' | 'Community' | 'Friends';
  createdBy: string;
  members: string[];
  isPrivate: boolean;
  createdAt: Date;
  totalDonations: number;
  groupPoints: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  requirements: string;
  earnedAt: Date;
}

export interface DonationRecord {
  id: string;
  date: Date;
  hospital: string;
  hospitalId: string;
  bloodGroup: string;
  unitsContributed: number;
  pointsEarned: number;
  campaign?: string;
  verified: boolean;
  certificateUrl?: string;
}

export interface ThankYouMessage {
  id: string;
  donorId: string;
  patientName: string;
  message: string;
  messageType: 'text' | 'audio' | 'video';
  mediaUrl?: string;
  hospital: string;
  createdAt: Date;
  isModerated: boolean;
  moderatedBy?: string;
}

export interface Analytics {
  totalDonors: number;
  activeDonors: number;
  totalHospitals: number;
  verifiedHospitals: number;
  totalDonations: number;
  ongoingRequests: number;
  upcomingCamps: number;
  totalPoints: number;
}

export interface UserContextType {
  user: User | Hospital | null;
  login: (email: string, password: string, userType: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: Partial<User | Hospital>) => Promise<boolean>;
  updateProfile: (updates: Partial<User | Hospital>) => Promise<boolean>;
  isLoading: boolean;
}