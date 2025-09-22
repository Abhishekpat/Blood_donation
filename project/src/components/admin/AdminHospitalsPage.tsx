import React, { useState, useEffect } from 'react';
import { Building2, CheckCircle, XCircle, Eye, Search, Filter } from 'lucide-react';
import { apiClient } from '../../lib/api';

const AdminHospitalsPage: React.FC = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVerified, setFilterVerified] = useState('');
  const [selectedHospital, setSelectedHospital] = useState<any>(null);

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getHospitals();
      setHospitals(response.hospitals || []);
    } catch (error) {
      console.error('Error fetching hospitals:', error);
      // Use demo data if API fails
      setHospitals([
        {
          _id: '1',
          name: 'Dr. Rajesh Kumar',
          email: 'admin@citygeneral.com',
          hospitalName: 'City General Hospital',
          hospitalType: 'Government',
          registrationNumber: 'CGH001',
          location: { city: 'Mumbai', state: 'Maharashtra' },
          contact: '+91-22-12345678',
          capacity: 500,
          specializations: ['Cardiology', 'Neurology', 'Emergency Medicine'],
          isVerified: true,
          verificationStatus: 'Verified',
          createdAt: new Date('2024-01-10')
        },
        {
          _id: '2',
          name: 'Dr. Sarah Patel',
          email: 'admin@metromedical.com',
          hospitalName: 'Metro Medical Center',
          hospitalType: 'Private',
          registrationNumber: 'MMC002',
          location: { city: 'Delhi', state: 'Delhi' },
          contact: '+91-11-87654321',
          capacity: 300,
          specializations: ['Oncology', 'Orthopedics', 'Pediatrics'],
          isVerified: false,
          verificationStatus: 'Pending',
          createdAt: new Date('2024-01-12')
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyHospital = async (hospitalId: string, verificationStatus: string) => {
    try {
      await apiClient.verifyHospital(hospitalId, { 
        verificationStatus, 
        govtRegistryMatch: true,
        notes: 'Verified by admin' 
      });
      fetchHospitals();
      alert(`Hospital ${verificationStatus.toLowerCase()} successfully!`);
    } catch (error) {
      console.error('Error verifying hospital:', error);
      alert('Failed to update hospital verification status');
    }
  };

  const filteredHospitals = hospitals.filter(hospital => {
    const matchesSearch = hospital.hospitalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         hospital.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVerified = !filterVerified || 
                           (filterVerified === 'verified' && hospital.isVerified) ||
                           (filterVerified === 'unverified' && !hospital.isVerified);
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
          <h1 className="text-3xl font-bold text-gray-900">Hospital Verification</h1>
          <p className="text-gray-600 mt-1">Review and verify hospital registrations</p>
        </div>
        <div className="flex items-center space-x-2">
          <Building2 className="text-purple-600" size={24} />
          <span className="text-sm text-gray-500">{hospitals.length} total hospitals</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by hospital name or email..."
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

      {/* Hospitals List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Hospitals ({filteredHospitals.length})</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {filteredHospitals.map((hospital) => (
            <div key={hospital._id} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {hospital.hospitalName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{hospital.hospitalName}</h3>
                    <p className="text-sm text-gray-600">{hospital.email}</p>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span>{hospital.hospitalType}</span>
                      <span>{hospital.location?.city}, {hospital.location?.state}</span>
                      <span>{hospital.capacity} beds</span>
                      <span>{hospital.specializations?.length || 0} specializations</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    {hospital.isVerified ? (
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
                    onClick={() => setSelectedHospital(hospital)}
                    className="text-purple-600 hover:text-purple-700 p-2"
                  >
                    <Eye size={16} />
                  </button>
                  
                  {!hospital.isVerified && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleVerifyHospital(hospital._id, 'Verified')}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                      >
                        Verify
                      </button>
                      <button
                        onClick={() => handleVerifyHospital(hospital._id, 'Rejected')}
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

      {/* Hospital Details Modal */}
      {selectedHospital && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Hospital Details</h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {selectedHospital.hospitalName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedHospital.hospitalName}</h3>
                  <p className="text-gray-600">{selectedHospital.email}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Contact Person</label>
                  <p className="text-gray-900">{selectedHospital.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Hospital Type</label>
                  <p className="text-gray-900">{selectedHospital.hospitalType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Registration Number</label>
                  <p className="text-gray-900">{selectedHospital.registrationNumber || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Capacity</label>
                  <p className="text-gray-900">{selectedHospital.capacity} beds</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Contact</label>
                  <p className="text-gray-900">{selectedHospital.contact || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Registration Date</label>
                  <p className="text-gray-900">{new Date(selectedHospital.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Specializations</label>
                <p className="text-gray-900">{selectedHospital.specializations?.join(', ') || 'Not provided'}</p>
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setSelectedHospital(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                {!selectedHospital.isVerified && (
                  <>
                    <button
                      onClick={() => {
                        handleVerifyHospital(selectedHospital._id, 'Verified');
                        setSelectedHospital(null);
                      }}
                      className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700"
                    >
                      Verify Hospital
                    </button>
                    <button
                      onClick={() => {
                        handleVerifyHospital(selectedHospital._id, 'Rejected');
                        setSelectedHospital(null);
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

export default AdminHospitalsPage;