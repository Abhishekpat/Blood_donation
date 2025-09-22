import React, { useState } from 'react';
import { Calendar, MapPin, Users, Clock, Filter, Search, Plus } from 'lucide-react';
import { apiClient } from '../../lib/api';

const BloodCampsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [registering, setRegistering] = useState<string | null>(null);

  // Demo camps data
  const camps = [
    {
      id: '1',
      title: 'Blood Donation Camp at Community Hall',
      description: 'Join us for a community blood donation drive to help save lives in our neighborhood.',
      organizer: 'Red Cross Society',
      date: new Date('2024-12-15'),
      startTime: '09:00',
      endTime: '17:00',
      location: {
        address: 'Community Hall, MG Road',
        city: 'Mumbai',
        state: 'Maharashtra'
      },
      targetDonors: 100,
      registeredDonors: ['1', '2', '3'],
      status: 'Upcoming',
      requirements: ['Age 18-65', 'Weight above 50kg', 'Good health'],
      image: 'https://images.pexels.com/photos/6823568/pexels-photo-6823568.jpeg?auto=compress&cs=tinysrgb&w=800'
    },
    {
      id: '2',
      title: 'Corporate Blood Drive - Tech Park',
      description: 'Annual blood donation camp organized by tech companies in the IT corridor.',
      organizer: 'IT Companies Association',
      date: new Date('2024-12-20'),
      startTime: '10:00',
      endTime: '16:00',
      location: {
        address: 'Tech Park, Electronic City',
        city: 'Bangalore',
        state: 'Karnataka'
      },
      targetDonors: 150,
      registeredDonors: ['1', '2'],
      status: 'Upcoming',
      requirements: ['Employee ID required', 'Health checkup on-site'],
      image: 'https://images.pexels.com/photos/6823568/pexels-photo-6823568.jpeg?auto=compress&cs=tinysrgb&w=800'
    },
    {
      id: '3',
      title: 'University Blood Donation Drive',
      description: 'Students and faculty coming together to donate blood for a noble cause.',
      organizer: 'University Medical Center',
      date: new Date('2024-12-25'),
      startTime: '08:00',
      endTime: '18:00',
      location: {
        address: 'University Campus, Sector 25',
        city: 'Delhi',
        state: 'Delhi'
      },
      targetDonors: 200,
      registeredDonors: ['1', '2', '3', '4', '5'],
      status: 'Upcoming',
      requirements: ['Student/Faculty ID', 'Age 18-60', 'Medical clearance'],
      image: 'https://images.pexels.com/photos/6823568/pexels-photo-6823568.jpeg?auto=compress&cs=tinysrgb&w=800'
    },
    {
      id: '4',
      title: 'Weekend Blood Camp - Shopping Mall',
      description: 'Convenient weekend blood donation camp at the city\'s largest shopping mall.',
      organizer: 'City Blood Bank',
      date: new Date('2024-12-28'),
      startTime: '11:00',
      endTime: '19:00',
      location: {
        address: 'Phoenix Mall, Kurla',
        city: 'Mumbai',
        state: 'Maharashtra'
      },
      targetDonors: 80,
      registeredDonors: ['1'],
      status: 'Upcoming',
      requirements: ['Valid ID proof', 'Good health', 'No recent illness'],
      image: 'https://images.pexels.com/photos/6823568/pexels-photo-6823568.jpeg?auto=compress&cs=tinysrgb&w=800'
    }
  ];
  const handleRegister = async (campId: string) => {
    try {
      setRegistering(campId);
      // Find the camp details
      const camp = camps.find(c => c.id === campId);
      if (camp) {
        alert(`Successfully registered for "${camp.title}"!\n\nCamp Details:\nDate: ${new Date(camp.date).toLocaleDateString()}\nTime: ${camp.startTime} - ${camp.endTime}\nLocation: ${camp.location.address}\nOrganizer: ${camp.organizer}\n\nYou will receive further instructions via email/SMS.`);
      } else {
        alert('Successfully registered for the camp!');
      }
    } catch (error) {
      console.error('Registration error:', error);
      if (error instanceof Error && error.message.includes('Already registered')) {
        alert('You are already registered for this camp.');
      } else {
        alert('Failed to register for the camp. Please try again.');
      }
    } finally {
      setRegistering(null);
    }
  };

  const filteredCamps = camps.filter(camp => {
    const matchesSearch = camp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         camp.organizer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCity = !filterCity || camp.location.city.toLowerCase().includes(filterCity.toLowerCase());
    return matchesSearch && matchesCity;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blood Donation Camps</h1>
          <p className="text-gray-600 mt-1">Join upcoming blood donation drives in your area</p>
        </div>
        <div className="flex items-center space-x-2">
          <Calendar className="text-red-600" size={24} />
          <span className="text-sm text-gray-500">{camps.length} camps available</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search camps by name or organizer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Filter by city..."
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="w-full md:w-48 pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Camps Grid */}
      {filteredCamps.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCamps.map((camp) => (
            <div key={camp.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              {camp.image && (
                <div className="h-48 bg-gray-200 overflow-hidden">
                  <img 
                    src={camp.image} 
                    alt={camp.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-bold text-gray-900 line-clamp-2">{camp.title}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    camp.status === 'Upcoming' ? 'bg-green-100 text-green-700' :
                    camp.status === 'Ongoing' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {camp.status}
                  </span>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{camp.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar size={16} className="mr-2" />
                    <span>{new Date(camp.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock size={16} className="mr-2" />
                    <span>{camp.startTime} - {camp.endTime}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin size={16} className="mr-2" />
                    <span>{camp.location.city}, {camp.location.state}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users size={16} className="mr-2" />
                    <span>{camp.registeredDonors?.length || 0} / {camp.targetDonors} registered</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    by {camp.organizer}
                  </div>
                  <button
                    onClick={() => handleRegister(camp.id)}
                    disabled={registering === camp.id || camp.status !== 'Upcoming'}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {registering === camp.id ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Registering...</span>
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        <span>Register</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Calendar className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No camps found</h3>
          <p className="text-gray-600">
            {searchTerm || filterCity ? 'Try adjusting your search criteria' : 'No blood donation camps are currently available'}
          </p>
        </div>
      )}
    </div>
  );
};

export default BloodCampsPage;