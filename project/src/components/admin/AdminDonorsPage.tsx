import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, Eye, Search, Filter } from 'lucide-react';
import { apiClient } from '../../lib/api';

const AdminDonorsPage: React.FC = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVerified, setFilterVerified] = useState('');
  const [selectedDonor, setSelectedDonor] = useState<any>(null);

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getUsersForVerification({ userType: 'donor' });
      setDonors(response.users || []);
    } catch (error) {
      console.error('Error fetching donors:', error);
      // Use demo data if API fails
      setDonors([
        {
          _id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          bloodGroup: 'O+',
          location: { city: 'Mumbai', state: 'Maharashtra' },
          contact: '+91-9876543210',
          isVerified: false,
          createdAt: new Date('2024-01-15'),
          donationHistory: [],
          points: 0
        },
        {
          _id: '2',
          name: 'Priya Sharma',
          email: 'priya@example.com',
          bloodGroup: 'A+',
          location: { city: 'Delhi', state: 'Delhi' },
          contact: '+91-9876543211',
          isVerified: true,
          createdAt: new Date('2024-01-10'),
          donationHistory: [{ date: new Date('2024-01-20'), hospital: 'AIIMS Delhi' }],
          points: 250
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyDonor = async (donorId: string, isVerified: boolean) => {
    try {
      await apiClient.verifyUser(donorId, { isVerified, notes: 'Verified by admin' });
      fetchDonors();
      alert(`Donor ${isVerified ? 'verified' : 'rejected'} successfully!`);
    } catch (error) {
      console.error('Error verifying donor:', error);
      alert('Failed to update donor verification status');
    }
  };

  const filteredDonors = donors.filter(donor => {
    const matchesSearch = donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         donor.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVerified = !filterVerified || 
                           (filterVerified === 'verified' && donor.isVerified) ||
                           (filterVerified === 'unverified' && !donor.isVerified);
    return matchesSearch && matchesVerified;
  });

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
          <h1 className="text-3xl font-bold text-gray-900">Donor Verification</h1>
          <p className="text-gray-600 mt-1">Review and verify donor registrations</p>
        </div>
        <div className="flex items-center space-x-2">
          <Users className="text-purple-600" size={24} />
          <span className="text-sm text-gray-500">{donors.length} total donors</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterVerified}
            onChange={(e) => setFilterVerified(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>
        </div>
      </div>

      {/* Donors List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Donors ({filteredDonors.length})</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {filteredDonors.map((donor) => (
            <div key={donor._id} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {donor.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{donor.name}</h3>
                    <p className="text-sm text-gray-600">{donor.email}</p>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span>{donor.bloodGroup}</span>
                      <span>{donor.location?.city}, {donor.location?.state}</span>
                      <span>{donor.donationHistory?.length || 0} donations</span>
                      <span>{donor.points || 0} points</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    {donor.isVerified ? (
                      <span className="flex items-center space-x-1 text-green-600">
                        <CheckCircle size={16} />
                        <span className="text-sm">Verified</span>
                      </span>
                    ) : (
                      <span className="flex items-center space-x-1 text-yellow-600">
                        <XCircle size={16} />
                        <span className="text-sm">Pending</span>
                      </span>
                    )}
                  </div>
                  
                  <button
                    onClick={() => setSelectedDonor(donor)}
                    className="text-purple-600 hover:text-purple-700 p-2"
                  >
                    <Eye size={16} />
                  </button>
                  
                  {!donor.isVerified && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleVerifyDonor(donor._id, true)}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                      >
                        Verify
                      </button>
                      <button
                        onClick={() => handleVerifyDonor(donor._id, false)}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Donor Details Modal */}
      {selectedDonor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Donor Details</h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {selectedDonor.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedDonor.name}</h3>
                  <p className="text-gray-600">{selectedDonor.email}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Blood Group</label>
                  <p className="text-gray-900">{selectedDonor.bloodGroup}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Contact</label>
                  <p className="text-gray-900">{selectedDonor.contact || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Location</label>
                  <p className="text-gray-900">{selectedDonor.location?.city}, {selectedDonor.location?.state}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Registration Date</label>
                  <p className="text-gray-900">{new Date(selectedDonor.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setSelectedDonor(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                {!selectedDonor.isVerified && (
                  <>
                    <button
                      onClick={() => {
                        handleVerifyDonor(selectedDonor._id, true);
                        setSelectedDonor(null);
                      }}
                      className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700"
                    >
                      Verify Donor
                    </button>
                    <button
                      onClick={() => {
                        handleVerifyDonor(selectedDonor._id, false);
                        setSelectedDonor(null);
                      }}
                      className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDonorsPage;