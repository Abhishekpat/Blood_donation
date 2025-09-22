import React, { useState } from 'react';
import { AlertTriangle, Plus, Clock, Users, MapPin, Edit, Trash2, Phone, User } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { apiClient } from '../../lib/api';

const HospitalRequestsPage: React.FC = () => {
  const { user } = useUser();
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [editingRequest, setEditingRequest] = useState<any>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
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
      description: 'Patient needs urgent blood transfusion due to accident. Critical condition.',
      status: 'Active',
      radiusKm: 5,
      createdAt: new Date('2024-01-15'),
      expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
      respondedDonors: [
        { donorId: '1', status: 'Interested', respondedAt: new Date('2024-01-15'), message: 'I am available to donate' },
        { donorId: '2', status: 'Confirmed', respondedAt: new Date('2024-01-15'), message: 'On my way to hospital' }
      ]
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
      description: 'Surgery scheduled tomorrow morning. Need blood units ready.',
      status: 'Active',
      radiusKm: 10,
      createdAt: new Date('2024-01-14'),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      respondedDonors: [
        { donorId: '3', status: 'Interested', respondedAt: new Date('2024-01-14'), message: 'Available for donation' }
      ]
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
      description: 'Routine surgery preparation. Blood units needed for backup.',
      status: 'Fulfilled',
      radiusKm: 15,
      createdAt: new Date('2024-01-10'),
      expiresAt: new Date('2024-01-13'),
      respondedDonors: [
        { donorId: '4', status: 'Donated', respondedAt: new Date('2024-01-11'), message: 'Donation completed successfully' }
      ]
    }
  ];

  const activeRequests = hospitalRequests.filter(req => req.status === 'Active');
  const fulfilledRequests = hospitalRequests.filter(req => req.status === 'Fulfilled');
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

  const handleEditRequest = (request: any) => {
    setEditingRequest(request);
    setNewRequest({
      patientName: request.patientName,
      bloodGroup: request.bloodGroup,
      unitsNeeded: request.unitsNeeded.toString(),
      urgency: request.urgency,
      contactPerson: request.contactPerson,
      contactNumber: request.contactNumber,
      description: request.description,
      radiusKm: request.radiusKm.toString()
    });
    setShowCreateRequest(true);
  };

  const handleUpdateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsCreating(true);
      
      const requestData = {
        ...newRequest,
        unitsNeeded: parseInt(newRequest.unitsNeeded),
        radiusKm: parseInt(newRequest.radiusKm || '10')
      };

      await apiClient.updateRequestStatus(editingRequest.id, requestData);
      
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
      setEditingRequest(null);
      
      alert('Blood request updated successfully!');
    } catch (error) {
      console.error('Update request error:', error);
      alert('Failed to update blood request. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    if (window.confirm('Are you sure you want to delete this blood request?')) {
      try {
        await apiClient.updateRequestStatus(requestId, { status: 'Cancelled' });
        alert('Blood request deleted successfully!');
      } catch (error) {
        console.error('Delete request error:', error);
        alert('Failed to delete blood request. Please try again.');
      }
    }
  };

  const handleViewResponses = (request: any) => {
    setSelectedRequest(request);
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Blood Requests</h1>
          <p className="text-gray-600 mt-1">Manage your hospital's blood requests</p>
        </div>
        <button
          onClick={() => setShowCreateRequest(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Create Request</span>
        </button>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {hospitalRequests.map((request) => (
          <div key={request.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{request.patientName}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getUrgencyColor(request.urgency)}`}>
                    {request.urgency}
                  </span>
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                    {request.status}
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
                <Clock size={16} className="mr-2" />
                <span>{getTimeLeft(new Date(request.expiresAt))}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Users size={16} className="mr-2" />
                <span>{request.respondedDonors?.length || 0} responses</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <MapPin size={16} className="mr-2" />
                <span>{request.radiusKm} km radius</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span>Contact: {request.contactPerson}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Created {new Date(request.createdAt).toLocaleDateString()} • {request.contactNumber}
              </div>
              <div className="flex space-x-2">
                {request.respondedDonors?.length > 0 && (
                  <button 
                    onClick={() => handleViewResponses(request)}
                    className="text-green-600 hover:text-green-700 p-2 text-sm font-medium"
                  >
                    View Responses ({request.respondedDonors.length})
                  </button>
                )}
                <button 
                  onClick={() => handleEditRequest(request)}
                  className="text-blue-600 hover:text-blue-700 p-2"
                >
                  <Edit size={16} />
                </button>
                <button 
                  onClick={() => handleDeleteRequest(request.id)}
                  className="text-red-600 hover:text-red-700 p-2"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hospitalRequests.length === 0 && (
        <div className="text-center py-12">
          <AlertTriangle className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No blood requests found</h3>
          <p className="text-gray-600">
            Create your first blood request to start connecting with donors.
          </p>
        </div>
      )}

      {/* Create Request Modal */}
      {showCreateRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {editingRequest ? 'Edit Blood Request' : 'Create Blood Request'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Radius will be automatically adjusted based on urgency level
              </p>
            </div>
            <form onSubmit={editingRequest ? handleUpdateRequest : handleCreateRequest} className="p-6 space-y-4">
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
                  <option value="Moderate">Moderate (Any distance)</option>
                  <option value="Urgent">Urgent (Within 10 km)</option>
                  <option value="Critical">Critical (Within 5 km)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {newRequest.urgency === 'Critical' && 'Critical requests will only notify donors within 5 km'}
                  {newRequest.urgency === 'Urgent' && 'Urgent requests will only notify donors within 10 km'}
                  {newRequest.urgency === 'Moderate' && 'Moderate requests can notify donors at any distance'}
                </p>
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
                  required
                ></textarea>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateRequest(false);
                    setEditingRequest(null);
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
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold"
                >
                  {isCreating ? (
                    editingRequest ? 'Updating...' : 'Creating...'
                  ) : (
                    editingRequest ? 'Update Request' : 'Create Request'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Responses Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                Donor Responses - {selectedRequest.patientName}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {selectedRequest.bloodGroup} • {selectedRequest.unitsNeeded} units needed
              </p>
            </div>
            <div className="p-6">
              {selectedRequest.respondedDonors?.length > 0 ? (
                <div className="space-y-4">
                  {selectedRequest.respondedDonors.map((response: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                            D
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">Donor Response</h4>
                            <p className="text-sm text-gray-600">Status: {response.status}</p>
                            <p className="text-xs text-gray-500">
                              Responded on {new Date(response.respondedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm">
                            Contact Donor
                          </button>
                          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
                            Approve
                          </button>
                        </div>
                      </div>
                      {response.message && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-700">{response.message}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No donor responses yet</p>
              )}
              
              <div className="mt-6">
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalRequestsPage;