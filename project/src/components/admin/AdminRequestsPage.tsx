import React, { useState, useEffect } from 'react';
import { AlertTriangle, Flag, CheckCircle, XCircle, Eye, Search, Filter } from 'lucide-react';
import { apiClient } from '../../lib/api';

const AdminRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterUrgency, setFilterUrgency] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await apiClient.request('/admin/requests', {
        method: 'GET'
      });
      setRequests(response.requests || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      // Use demo data if API fails
      setRequests([
        {
          _id: '1',
          patientName: 'John Emergency',
          bloodGroup: 'O+',
          unitsNeeded: 2,
          urgency: 'Critical',
          hospital: 'City General Hospital',
          hospitalId: { hospitalName: 'City General Hospital', hospitalType: 'Government' },
          status: 'Active',
          description: 'Emergency surgery required immediately',
          contactPerson: 'Dr. Smith',
          contactNumber: '+91-9876543210',
          createdAt: new Date('2024-01-15'),
          expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
          respondedDonors: [{ donorId: 'donor1' }, { donorId: 'donor2' }],
          flagged: false
        },
        {
          _id: '2',
          patientName: 'Suspicious Request',
          bloodGroup: 'AB-',
          unitsNeeded: 10,
          urgency: 'Critical',
          hospital: 'Fake Hospital',
          hospitalId: { hospitalName: 'Fake Hospital', hospitalType: 'Private' },
          status: 'Active',
          description: 'Need blood urgently for fake patient',
          contactPerson: 'Fake Doctor',
          contactNumber: '+91-0000000000',
          createdAt: new Date('2024-01-14'),
          expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
          respondedDonors: [],
          flagged: true,
          flagReason: 'Suspicious activity - unverified hospital'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFlagRequest = async (requestId: string, flagged: boolean, reason?: string) => {
    try {
      await apiClient.request(`/admin/flag-request/${requestId}`, {
        method: 'POST',
        body: JSON.stringify({ flagged, reason })
      });
      fetchRequests();
      alert(`Request ${flagged ? 'flagged' : 'unflagged'} successfully!`);
    } catch (error) {
      console.error('Error flagging request:', error);
      alert('Failed to update request status');
    }
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.hospital.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || request.status === filterStatus;
    const matchesUrgency = !filterUrgency || request.urgency === filterUrgency;
    return matchesSearch && matchesStatus && matchesUrgency;
  });

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'Critical': return 'bg-red-100 text-red-700';
      case 'Urgent': return 'bg-orange-100 text-orange-700';
      case 'Moderate': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-700';
      case 'Fulfilled': return 'bg-blue-100 text-blue-700';
      case 'Cancelled': return 'bg-red-100 text-red-700';
      case 'Expired': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blood Requests Management</h1>
          <p className="text-gray-600 mt-1">Monitor and manage all blood requests</p>
        </div>
        <div className="flex items-center space-x-2">
          <AlertTriangle className="text-purple-600" size={24} />
          <span className="text-sm text-gray-500">{requests.length} total requests</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Requests</p>
              <p className="text-2xl font-bold text-gray-900">{requests.length}</p>
            </div>
            <AlertTriangle className="text-gray-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Active Requests</p>
              <p className="text-2xl font-bold text-green-600">
                {requests.filter(r => r.status === 'Active').length}
              </p>
            </div>
            <CheckCircle className="text-green-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Flagged Requests</p>
              <p className="text-2xl font-bold text-red-600">
                {requests.filter(r => r.flagged).length}
              </p>
            </div>
            <Flag className="text-red-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Critical Requests</p>
              <p className="text-2xl font-bold text-orange-600">
                {requests.filter(r => r.urgency === 'Critical').length}
              </p>
            </div>
            <AlertTriangle className="text-orange-400" size={24} />
          </div>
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
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Fulfilled">Fulfilled</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Expired">Expired</option>
          </select>
          <select
            value={filterUrgency}
            onChange={(e) => setFilterUrgency(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">All Urgency</option>
            <option value="Critical">Critical</option>
            <option value="Urgent">Urgent</option>
            <option value="Moderate">Moderate</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">All Blood Requests ({filteredRequests.length})</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {filteredRequests.map((request) => (
            <div key={request._id} className={`p-6 hover:bg-gray-50 ${request.flagged ? 'bg-red-50' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {request.patientName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{request.patientName}</h3>
                      {request.flagged && <Flag className="text-red-500" size={16} />}
                    </div>
                    <p className="text-sm text-gray-600">{request.hospital}</p>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span>{request.bloodGroup}</span>
                      <span>{request.unitsNeeded} units</span>
                      <span>{request.respondedDonors?.length || 0} responses</span>
                      <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(request.urgency)}`}>
                    {request.urgency}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                    {request.status}
                  </span>
                  
                  <button
                    onClick={() => setSelectedRequest(request)}
                    className="text-purple-600 hover:text-purple-700 p-2"
                  >
                    <Eye size={16} />
                  </button>
                  
                  {!request.flagged ? (
                    <button
                      onClick={() => handleFlagRequest(request._id, true, 'Flagged by admin for review')}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                    >
                      Flag as Fake
                    </button>
                  ) : (
                    <button
                      onClick={() => handleFlagRequest(request._id, false)}
                      className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                    >
                      Remove Flag
                    </button>
                  )}
                </div>
              </div>
              
              {request.flagged && request.flagReason && (
                <div className="mt-3 p-3 bg-red-100 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700">
                    <strong>Flagged:</strong> {request.flagReason}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Request Details Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Request Details</h2>
                {selectedRequest.flagged && <Flag className="text-red-500" size={20} />}
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {selectedRequest.patientName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedRequest.patientName}</h3>
                  <p className="text-gray-600">{selectedRequest.hospital}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Blood Group</label>
                  <p className="text-gray-900 font-semibold">{selectedRequest.bloodGroup}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Units Needed</label>
                  <p className="text-gray-900">{selectedRequest.unitsNeeded}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Urgency</label>
                  <p className="text-gray-900">{selectedRequest.urgency}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <p className="text-gray-900">{selectedRequest.status}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Contact Person</label>
                  <p className="text-gray-900">{selectedRequest.contactPerson}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Contact Number</label>
                  <p className="text-gray-900">{selectedRequest.contactNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Created</label>
                  <p className="text-gray-900">{new Date(selectedRequest.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Responses</label>
                  <p className="text-gray-900">{selectedRequest.respondedDonors?.length || 0} donors</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <p className="text-gray-900 mt-1">{selectedRequest.description}</p>
              </div>
              
              {selectedRequest.flagged && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-semibold text-red-900 mb-2">Flagged Request</h4>
                  <p className="text-red-700">{selectedRequest.flagReason}</p>
                </div>
              )}
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                {!selectedRequest.flagged ? (
                  <button
                    onClick={() => {
                      handleFlagRequest(selectedRequest._id, true, 'Flagged by admin for review');
                      setSelectedRequest(null);
                    }}
                    className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700"
                  >
                    Flag as Fake
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleFlagRequest(selectedRequest._id, false);
                      setSelectedRequest(null);
                    }}
                    className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700"
                  >
                    Remove Flag
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRequestsPage;