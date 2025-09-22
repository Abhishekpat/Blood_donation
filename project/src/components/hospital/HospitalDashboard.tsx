import React, { useState } from 'react';
import { Users, AlertTriangle, MapPin, Clock, Phone, Plus, Send, Map } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { apiClient } from '../../lib/api';
import DonorMap from './DonorMap';

const HospitalDashboard: React.FC = () => {
  const { user } = useUser();
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newRequest, setNewRequest] = useState({
    patientName: '',
    bloodGroup: '',
    unitsNeeded: '',
    urgency: 'Urgent',
    contactPerson: '',
    contactNumber: '',
    description: '',
    radiusKm: '10'
  });

  // Demo hospital requests data
  const hospitalRequests = [
    {
      id: '1',
      patientName: 'Rajesh Kumar',
      bloodGroup: 'O+',
      unitsNeeded: 2,
      urgency: 'Critical',
      hospital: (user as any)?.hospitalName || 'City General Hospital',
      hospitalId: user?.id,
      contactPerson: 'Dr. Sharma',
      contactNumber: '+91-9876543210',
      description: 'Patient needs urgent blood transfusion due to accident.',
      status: 'Active',
      createdAt: new Date('2024-01-15'),
      expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
      respondedDonors: [{ donorId: '1', status: 'Interested' }, { donorId: '2', status: 'Confirmed' }]
    },
    {
      id: '2',
      patientName: 'Priya Singh',
      bloodGroup: 'A+',
      unitsNeeded: 1,
      urgency: 'Urgent',
      hospital: (user as any)?.hospitalName || 'City General Hospital',
      hospitalId: user?.id,
      contactPerson: 'Dr. Patel',
      contactNumber: '+91-9876543211',
      description: 'Surgery scheduled tomorrow morning.',
      status: 'Active',
      createdAt: new Date('2024-01-14'),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      respondedDonors: [{ donorId: '3', status: 'Interested' }]
    },
    {
      id: '3',
      patientName: 'Mr. Gupta',
      bloodGroup: 'B+',
      unitsNeeded: 1,
      urgency: 'Moderate',
      hospital: (user as any)?.hospitalName || 'City General Hospital',
      hospitalId: user?.id,
      contactPerson: 'Dr. Kumar',
      contactNumber: '+91-9876543212',
      description: 'Routine surgery preparation.',
      status: 'Fulfilled',
      createdAt: new Date('2024-01-10'),
      expiresAt: new Date('2024-01-13'),
      respondedDonors: [{ donorId: '4', status: 'Donated' }]
    }
  ];

  const activeRequests = hospitalRequests.filter(req => req.status === 'Active');
  const fulfilledRequests = hospitalRequests.filter(req => req.status === 'Fulfilled');
  const stats = [
    {
      label: 'Active Requests',
      value: activeRequests.length,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      label: 'Total Responses',
      value: activeRequests.reduce((total, req) => total + (req.respondedDonors?.length || 0), 0),
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      label: 'Total Fulfilled',
      value: fulfilledRequests.length,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Total Requests',
      value: hospitalRequests.length,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      isText: false
    }
  ];

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsCreating(true);
      
      const requestData = {
        ...newRequest,
        unitsNeeded: parseInt(newRequest.unitsNeeded),
        radiusKm: parseInt(newRequest.radiusKm || '10')
      };

      await apiClient.createEmergencyRequest(requestData);
      
      // Reset form
      setNewRequest({
        patientName: '',
        bloodGroup: '',
        unitsNeeded: '',
        urgency: 'Urgent',
        contactPerson: '',
        contactNumber: '',
        description: '',
        radiusKm: '10'
      });
      
      setShowCreateRequest(false);
      
      alert('Blood request created successfully! Nearby donors will be notified.');
    } catch (error) {
      console.error('Create request error:', error);
      alert('Failed to create blood request. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{(user as any)?.hospitalName}</h1>
            <p className="text-blue-100 mb-4">
              {(user as any)?.hospitalType} Hospital • Capacity: {(user as any)?.capacity} beds
            </p>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <span className="text-sm">Verified Hospital</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin size={16} />
                <span className="text-sm">{user?.location.city}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <button
              onClick={() => setShowCreateRequest(true)}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Create Blood Request</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color} mt-1`}>
                  {stat.isText ? stat.value : stat.value}
                </p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-full`}>
                <AlertTriangle className={stat.color} size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="space-y-8">
        {/* Donor Map Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Nearby Donors Map</h2>
                <p className="text-gray-600 text-sm">Available donors within 10km radius</p>
              </div>
              <div className="flex items-center space-x-2">
                <Map className="text-blue-600" size={20} />
                <span className="text-sm text-gray-500">5 donors found</span>
              </div>
            </div>
          </div>
          <div className="p-6">
            <DonorMap />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Blood Requests */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Active Blood Requests</h2>
          </div>
          <div className="p-6">
            {hospitalRequests.length > 0 ? (
              <div className="space-y-4">
                {activeRequests.slice(0, 3).map(request => (
                  <div key={request.id} className={`border-l-4 pl-4 ${
                    request.urgency === 'Critical' ? 'border-red-600' : 
                    request.urgency === 'Urgent' ? 'border-orange-500' : 'border-yellow-500'
                  }`}>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-gray-900">{request.patientName}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        request.urgency === 'Critical' ? 'bg-red-100 text-red-700' : 
                        request.urgency === 'Urgent' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {request.urgency}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {request.bloodGroup} • {request.unitsNeeded} units needed
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock size={12} />
                        <span>{Math.round((new Date(request.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60))}h left</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users size={12} />
                        <span>{request.respondedDonors?.length || 0} responses</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No active blood requests</p>
            )}
          </div>
        </div>

        {/* Recent Donor Responses */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Recent Donor Responses</h2>
          </div>
          <div className="p-6">
            {activeRequests.some(req => req.respondedDonors?.length > 0) ? (
              <div className="space-y-4">
                {activeRequests
                  .filter(req => req.respondedDonors?.length > 0)
                  .slice(0, 3)
                  .map(request => (
                    <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">{request.patientName} ({request.bloodGroup})</h4>
                      <div className="space-y-2">
                        {request.respondedDonors?.slice(0, 2).map((response: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                                D
                              </div>
                              <div>
                                <p className="text-sm font-medium">Donor Response</p>
                                <p className="text-xs text-gray-500">{response.status}</p>
                              </div>
                            </div>
                            <span className="text-xs text-gray-500">
                              {new Date(response.respondedAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No donor responses yet</p>
            )}
          </div>
        </div>
        </div>
      </div>

      {/* Create Request Modal */}
      {showCreateRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Create Blood Request</h2>
            </div>
            <form onSubmit={handleCreateRequest} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient Name</label>
                <input
                  type="text"
                  value={newRequest.patientName}
                  onChange={(e) => setNewRequest({ ...newRequest, patientName: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Blood Group</label>
                  <select
                    value={newRequest.bloodGroup}
                    onChange={(e) => setNewRequest({ ...newRequest, bloodGroup: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Units Needed</label>
                  <input
                    type="number"
                    value={newRequest.unitsNeeded}
                    onChange={(e) => setNewRequest({ ...newRequest, unitsNeeded: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level</label>
                <select
                  value={newRequest.urgency}
                  onChange={(e) => setNewRequest({ ...newRequest, urgency: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Moderate">Moderate</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person</label>
                <input
                  type="text"
                  value={newRequest.contactPerson}
                  onChange={(e) => setNewRequest({ ...newRequest, contactPerson: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</label>
                <input
                  type="tel"
                  value={newRequest.contactNumber}
                  onChange={(e) => setNewRequest({ ...newRequest, contactNumber: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newRequest.description}
                  onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Brief description of the medical situation..."
                ></textarea>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateRequest(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold flex items-center justify-center space-x-2"
                >
                  {isCreating ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Send size={20} />
                      <span>Send Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalDashboard;