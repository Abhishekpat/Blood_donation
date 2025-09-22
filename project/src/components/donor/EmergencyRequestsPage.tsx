import React, { useState } from 'react';
import { AlertTriangle, MapPin, Clock, Phone, User, Filter, Search } from 'lucide-react';
import { apiClient } from '../../lib/api';
import { useUser } from '../../context/UserContext';

const EmergencyRequestsPage: React.FC = () => {
  const { user } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBloodGroup, setFilterBloodGroup] = useState('');
  const [filterUrgency, setFilterUrgency] = useState('');
  const [responding, setResponding] = useState<string | null>(null);

  // Demo emergency requests data
  const requests = [
    {
      id: '1',
      patientName: 'Rajesh Kumar',
      bloodGroup: 'O+',
      unitsNeeded: 2,
      urgency: 'Critical',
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
      status: 'Active',
      radiusKm: 10,
      createdAt: new Date('2024-01-10'),
      expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
      respondedDonors: [{ donorId: '1' }, { donorId: '2' }]
    },
    {
      id: '2',
      patientName: 'Priya Singh',
      bloodGroup: 'A+',
      unitsNeeded: 1,
      urgency: 'Urgent',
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
      status: 'Active',
      radiusKm: 15,
      createdAt: new Date('2024-01-11'),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      respondedDonors: [{ donorId: '1' }]
    },
    {
      id: '3',
      patientName: 'Baby Arjun',
      bloodGroup: 'B+',
      unitsNeeded: 1,
      urgency: 'Critical',
      hospital: 'Children\'s Hospital',
      hospitalId: 'hospital-3',
      location: {
        city: 'Chennai',
        state: 'Tamil Nadu',
        coordinates: { lat: 13.0827, lng: 80.2707 }
      },
      contactPerson: 'Dr. Ravi',
      contactNumber: '+91-9876543212',
      description: 'Newborn baby requires immediate blood transfusion. Parents are devastated.',
      status: 'Active',
      radiusKm: 5,
      createdAt: new Date('2024-01-12'),
      expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
      respondedDonors: []
    },
    {
      id: '4',
      patientName: 'Elderly Mr. Gupta',
      bloodGroup: 'AB+',
      unitsNeeded: 3,
      urgency: 'Urgent',
      hospital: 'Senior Care Hospital',
      hospitalId: 'hospital-4',
      location: {
        city: 'Pune',
        state: 'Maharashtra',
        coordinates: { lat: 18.5204, lng: 73.8567 }
      },
      contactPerson: 'Dr. Mehta',
      contactNumber: '+91-9876543213',
      description: 'Elderly patient undergoing major surgery. Family is very worried.',
      status: 'Active',
      radiusKm: 12,
      createdAt: new Date('2024-01-13'),
      expiresAt: new Date(Date.now() + 18 * 60 * 60 * 1000),
      respondedDonors: [{ donorId: '2' }, { donorId: '3' }]
    }
  ];
  const handleRespond = async (requestId: string) => {
    try {
      setResponding(requestId);
      const request = requests.find(r => r.id === requestId);
      if (!request) {
        throw new Error('Request not found');
      }
      
      // Check blood group compatibility
      const userBloodGroup = (user as any)?.bloodGroup;
      if (userBloodGroup !== request.bloodGroup) {
        alert('Your blood group does not match the required blood group for this request.');
        return;
      }
      
      await apiClient.respondToRequest(requestId, {
        status: 'Interested',
        message: 'I am available to donate blood. Please contact me.'
      });
      alert(`Your response has been recorded for ${request.patientName}'s request!\n\nRequest Details:\nBlood Group: ${request.bloodGroup}\nUnits Needed: ${request.unitsNeeded}\nHospital: ${request.hospital}\nContact: ${request.contactPerson} (${request.contactNumber})\n\nThe hospital will contact you soon with further instructions.`);
    } catch (error) {
      console.error('Response error:', error);
      if (error instanceof Error && error.message.includes('Blood group does not match')) {
        alert('Your blood group does not match the required blood group for this request.');
      } else {
        alert('Failed to respond to the request. Please try again.');
      }
    } finally {
      setResponding(null);
    }
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.hospital.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBloodGroup = !filterBloodGroup || request.bloodGroup === filterBloodGroup;
    const matchesUrgency = !filterUrgency || request.urgency === filterUrgency;
    // Only show requests that match the donor's blood group or are compatible
    const userBloodGroup = (user as any)?.bloodGroup;
    const isCompatible = !userBloodGroup || request.bloodGroup === userBloodGroup || 
                        (userBloodGroup === 'O-' && ['A-', 'B-', 'AB-', 'O-'].includes(request.bloodGroup)) ||
                        (userBloodGroup === 'O+' && ['A+', 'B+', 'AB+', 'O+', 'A-', 'B-', 'AB-', 'O-'].includes(request.bloodGroup));
    
    return matchesSearch && matchesBloodGroup && matchesUrgency && isCompatible;
  });

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'Critical': return 'bg-red-100 text-red-700 border-red-200';
      case 'Urgent': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getTimeLeft = (expiresAt: Date) => {
    const now = new Date();
    const timeLeft = new Date(expiresAt).getTime() - now.getTime();
    const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hoursLeft > 0) {
      return `${hoursLeft}h ${minutesLeft}m left`;
    } else if (minutesLeft > 0) {
      return `${minutesLeft}m left`;
    } else {
      return 'Expired';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Emergency Blood Requests</h1>
          <p className="text-gray-600 mt-1">Help save lives by responding to urgent blood requests</p>
        </div>
        <div className="flex items-center space-x-2">
          <AlertTriangle className="text-red-600" size={24} />
          <span className="text-sm text-gray-500">{requests.length} active requests</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by patient name or hospital..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterBloodGroup}
            onChange={(e) => setFilterBloodGroup(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">All Blood Groups</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>
          <select
            value={filterUrgency}
            onChange={(e) => setFilterUrgency(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">All Urgency Levels</option>
            <option value="Critical">Critical</option>
            <option value="Urgent">Urgent</option>
            <option value="Moderate">Moderate</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      {filteredRequests.length > 0 ? (
        <div className="space-y-4">
          {filteredRequests.map((request) => (
            <div key={request.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{request.patientName}</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getUrgencyColor(request.urgency)}`}>
                      {request.urgency}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-3">{request.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-red-600">{request.bloodGroup}</div>
                  <div className="text-sm text-gray-500">{request.unitsNeeded} units needed</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin size={16} className="mr-2" />
                  <span>{request.hospital}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock size={16} className="mr-2" />
                  <span>{getTimeLeft(request.expiresAt)}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Phone size={16} className="mr-2" />
                  <span>{request.contactNumber}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <User size={16} className="mr-2" />
                  <span>{request.contactPerson}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  {request.respondedDonors?.length || 0} donors responded • 
                  Posted {new Date(request.createdAt).toLocaleDateString()}
                </div>
                <button
                  onClick={() => handleRespond(request.id)}
                  disabled={responding === request.id || (user as any)?.bloodGroup !== request.bloodGroup}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  title={(user as any)?.bloodGroup !== request.bloodGroup ? 'Blood group does not match' : ''}
                >
                  {responding === request.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Responding...</span>
                    </>
                  ) : (user as any)?.bloodGroup !== request.bloodGroup ? (
                    <>
                      <AlertTriangle size={16} />
                      <span>Not Compatible</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={16} />
                      <span>I Can Help</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <AlertTriangle className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No emergency requests found</h3>
          <p className="text-gray-600">
            {searchTerm || filterBloodGroup || filterUrgency ? 
              'Try adjusting your search criteria' : 
              'No emergency blood requests are currently active'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default EmergencyRequestsPage;