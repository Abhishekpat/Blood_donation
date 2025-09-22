import React, { useState } from 'react';
import { Users, MapPin, Phone, Search, Filter, Heart } from 'lucide-react';
import { apiClient } from '../../lib/api';
import { useUser } from '../../context/UserContext';

const HospitalDonorsPage: React.FC = () => {
  const { user } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBloodGroup, setFilterBloodGroup] = useState('');
  const [filterDistance, setFilterDistance] = useState('');
  const [selectedDonor, setSelectedDonor] = useState<any>(null);

  // Demo donors data
  const donors = [
    {
      id: '1',
      name: 'John Doe',
      bloodGroup: 'O+',
      location: { city: 'Mumbai', state: 'Maharashtra' },
      contact: '+91-9876543210',
      availabilityStatus: 'Available',
      points: 1250,
      rank: 'Silver Donor',
      lastDonationDate: new Date('2024-01-15')
    },
    {
      id: '2',
      name: 'Priya Sharma',
      bloodGroup: 'A+',
      location: { city: 'Mumbai', state: 'Maharashtra' },
      contact: '+91-9876543211',
      availabilityStatus: 'Available',
      points: 2000,
      rank: 'Gold Donor',
      lastDonationDate: new Date('2023-12-10')
    },
    {
      id: '3',
      name: 'Mike Wilson',
      bloodGroup: 'B+',
      location: { city: 'Mumbai', state: 'Maharashtra' },
      contact: '+91-9876543212',
      availabilityStatus: 'Recently Donated',
      points: 750,
      rank: 'Bronze Donor',
      lastDonationDate: new Date('2024-01-20')
    },
    {
      id: '4',
      name: 'Sarah Wilson',
      bloodGroup: 'AB+',
      location: { city: 'Mumbai', state: 'Maharashtra' },
      contact: '+91-9876543213',
      availabilityStatus: 'Available',
      points: 3750,
      rank: 'Gold Donor',
      lastDonationDate: new Date('2023-11-15')
    },
    {
      id: '5',
      name: 'Amit Patel',
      bloodGroup: 'O-',
      location: { city: 'Mumbai', state: 'Maharashtra' },
      contact: '+91-9876543214',
      availabilityStatus: 'Available',
      points: 5000,
      rank: 'Platinum Donor',
      lastDonationDate: new Date('2023-10-20')
    },
    {
      id: '6',
      name: 'Anjali Singh',
      bloodGroup: 'A-',
      location: { city: 'Mumbai', state: 'Maharashtra' },
      contact: '+91-9876543215',
      availabilityStatus: 'Not Available',
      points: 1500,
      rank: 'Silver Donor',
      lastDonationDate: new Date('2024-01-25')
    }
  ];

  const filteredDonors = donors.filter(donor => {
    const matchesSearch = donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         donor.bloodGroup.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBloodGroup = !filterBloodGroup || donor.bloodGroup === filterBloodGroup;
    const matchesDistance = !filterDistance || true; // Distance filtering can be implemented based on coordinates
    return matchesSearch && matchesBloodGroup && matchesDistance;
  });

  const handleContactDonor = (donor: any) => {
    setSelectedDonor(donor);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available': return 'bg-green-100 text-green-700';
      case 'Recently Donated': return 'bg-yellow-100 text-yellow-700';
      case 'Not Available': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nearby Donors</h1>
          <p className="text-gray-600 mt-1">Find and contact blood donors in your area</p>
        </div>
        <div className="flex items-center space-x-2">
          <Users className="text-blue-600" size={24} />
          <span className="text-sm text-gray-500">{donors.length} donors found</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by name or blood group..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterBloodGroup}
            onChange={(e) => setFilterBloodGroup(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Blood Groups</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>
          <select
            value={filterDistance}
            onChange={(e) => setFilterDistance(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Distances</option>
            <option value="5">Within 5 km</option>
            <option value="10">Within 10 km</option>
            <option value="20">Within 20 km</option>
          </select>
        </div>
      </div>

      {/* Donors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDonors.map((donor) => (
          <div key={donor.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {donor.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{donor.name}</h3>
                  <p className="text-sm text-gray-600">{donor.rank}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(donor.availabilityStatus)}`}>
                {donor.availabilityStatus}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Heart className="text-red-600" size={16} />
                  <span className="font-semibold text-red-600">{donor.bloodGroup}</span>
                </div>
                <div className="text-sm text-gray-600">
                  {donor.points} points
                </div>
              </div>
              
              <div className="flex items-center text-sm text-gray-600">
                <MapPin size={16} className="mr-2" />
                <span>{donor.location?.city}, {donor.location?.state}</span>
              </div>
              
              {donor.contact && (
                <div className="flex items-center text-sm text-gray-600">
                  <Phone size={16} className="mr-2" />
                  <span>{donor.contact}</span>
                </div>
              )}
            </div>

            {donor.lastDonationDate && (
              <div className="text-xs text-gray-500 mb-4">
                Last donation: {new Date(donor.lastDonationDate).toLocaleDateString()}
              </div>
            )}

            <button 
              onClick={() => handleContactDonor(donor)}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              disabled={donor.availabilityStatus !== 'Available'}
            >
              {donor.availabilityStatus === 'Available' ? 'Contact Donor' : 'Not Available'}
            </button>
          </div>
        ))}
      </div>

      {filteredDonors.length === 0 && (
        <div className="text-center py-12">
          <Users className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No donors found</h3>
          <p className="text-gray-600">
            Try adjusting your search criteria or expanding the distance range.
          </p>
        </div>
      )}

      {/* Contact Donor Modal */}
      {selectedDonor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Contact Donor</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {selectedDonor.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedDonor.name}</h3>
                  <p className="text-gray-600">{selectedDonor.bloodGroup} • {selectedDonor.rank}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {selectedDonor.contact && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Phone size={16} className="text-gray-600" />
                      <span className="text-gray-700">Phone</span>
                    </div>
                    <a 
                      href={`tel:${selectedDonor.contact}`}
                      className="text-blue-600 font-medium hover:text-blue-700"
                    >
                      {selectedDonor.contact}
                    </a>
                  </div>
                )}
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <MapPin size={16} className="text-gray-600" />
                    <span className="text-gray-700">Location</span>
                  </div>
                  <span className="text-gray-900">{selectedDonor.location?.city}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Heart size={16} className="text-gray-600" />
                    <span className="text-gray-700">Status</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedDonor.availabilityStatus)}`}>
                    {selectedDonor.availabilityStatus}
                  </span>
                </div>
              </div>
              
              <div className="flex space-x-4 mt-6">
                <button
                  onClick={() => setSelectedDonor(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                {selectedDonor.contact && (
                  <a
                    href={`tel:${selectedDonor.contact}`}
                    className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium text-center"
                  >
                    Call Now
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalDonorsPage;