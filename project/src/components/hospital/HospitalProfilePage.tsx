import React, { useState } from 'react';
import { Building2, Edit, Save, X, MapPin, Phone, Mail, Users, Award } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const HospitalProfilePage: React.FC = () => {
  const { user, updateProfile } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    hospitalName: (user as any)?.hospitalName || '',
    hospitalType: (user as any)?.hospitalType || '',
    contact: (user as any)?.contact || '',
    capacity: (user as any)?.capacity || '',
    specializations: (user as any)?.specializations?.join(', ') || '',
    address: user?.location?.address || (user as any)?.address || ''
  });

  const handleSave = async () => {
    const success = await updateProfile({
      ...formData,
      specializations: formData.specializations.split(',').map(s => s.trim()).filter(s => s)
    });
    if (success) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      hospitalName: (user as any)?.hospitalName || '',
      hospitalType: (user as any)?.hospitalType || '',
      contact: (user as any)?.contact || '',
      capacity: (user as any)?.capacity || '',
      specializations: (user as any)?.specializations?.join(', ') || '',
      address: user?.location?.address || (user as any)?.address || ''
    });
    setIsEditing(false);
  };

  // Demo stats
  const hospitalStats = {
    totalRequests: 15,
    activeRequests: 3,
    totalDonationsReceived: 45,
    verifiedDonations: 42
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Hospital Profile</h1>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Edit size={20} />
            <span>Edit Profile</span>
          </button>
        ) : (
          <div className="flex space-x-3">
            <button
              onClick={handleCancel}
              className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors flex items-center space-x-2"
            >
              <X size={20} />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Save size={20} />
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hospital Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="text-center mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                {(user as any)?.hospitalName?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{(user as any)?.hospitalName}</h2>
              <p className="text-gray-600">{(user as any)?.hospitalType} Hospital</p>
              <div className="flex items-center justify-center space-x-2 mt-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Verified</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Capacity</p>
                  <p className="text-xl font-bold text-blue-600">{(user as any)?.capacity || 0}</p>
                </div>
                <Users className="text-blue-600" size={24} />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Specializations</p>
                  <p className="text-xl font-bold text-green-600">{(user as any)?.specializations?.length || 0}</p>
                </div>
                <Award className="text-green-600" size={24} />
              </div>

              <div className="p-3 bg-purple-50 rounded-lg text-center">
                <p className="text-sm text-gray-600">Verification Status</p>
                <p className="text-lg font-bold text-purple-600">Verified</p>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Hospital Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <span>{user?.name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <div className="flex items-center space-x-2 text-gray-900">
                  <Mail size={16} />
                  <span>{user?.email}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hospital Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.hospitalName}
                    onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <Building2 size={16} />
                    <span>{(user as any)?.hospitalName}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hospital Type</label>
                {isEditing ? (
                  <select
                    value={formData.hospitalType}
                    onChange={(e) => setFormData({ ...formData, hospitalType: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Government">Government</option>
                    <option value="Private">Private</option>
                    <option value="NGO">NGO</option>
                  </select>
                ) : (
                  <div className="text-gray-900">
                    <span>{(user as any)?.hospitalType}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <Phone size={16} />
                    <span>{(user as any)?.contact || 'Not provided'}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Capacity (Beds)</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="1"
                  />
                ) : (
                  <div className="text-gray-900">
                    <span>{(user as any)?.capacity || 'Not provided'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              {isEditing ? (
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <div className="flex items-start space-x-2 text-gray-900">
                  <MapPin size={16} className="mt-1" />
                  <span>{user?.location?.address || (user as any)?.address || 'Not provided'}</span>
                </div>
              )}
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Specializations</label>
              {isEditing ? (
                <textarea
                  value={formData.specializations}
                  onChange={(e) => setFormData({ ...formData, specializations: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Cardiology, Neurology, Emergency Medicine (comma separated)"
                />
              ) : (
                <div className="text-gray-900">
                  <span>{(user as any)?.specializations?.join(', ') || 'Not provided'}</span>
                </div>
              )}
            </div>
          </div>

          {/* Hospital Statistics */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Hospital Statistics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{hospitalStats.totalRequests}</div>
                <div className="text-sm text-gray-600">Total Requests</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{hospitalStats.activeRequests}</div>
                <div className="text-sm text-gray-600">Active Requests</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{hospitalStats.totalDonationsReceived}</div>
                <div className="text-sm text-gray-600">Donations Received</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{hospitalStats.verifiedDonations}</div>
                <div className="text-sm text-gray-600">Verified Donations</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalProfilePage;