import React, { useState } from 'react';
import { User, Edit, Save, X, MapPin, Phone, Mail, Calendar, Award, Heart } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const DonorProfilePage: React.FC = () => {
  const { user, updateProfile } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    contact: (user as any)?.contact || '',
    age: (user as any)?.age || '',
    gender: (user as any)?.gender || '',
    address: user?.location?.address || (user as any)?.address || '',
    diseases: (user as any)?.diseases || ''
  });

  const handleSave = async () => {
    const success = await updateProfile(formData);
    if (success) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      contact: (user as any)?.contact || '',
      age: (user as any)?.age || '',
      gender: (user as any)?.gender || '',
      address: user?.location?.address || (user as any)?.address || '',
      diseases: (user as any)?.diseases || ''
    });
    setIsEditing(false);
  };

  // Demo data for badges if none exist
  const demoBadges = [
    {
      id: '1',
      name: 'First Donation',
      description: 'Completed your first blood donation',
      icon: 'award',
      color: 'bg-yellow-500',
      earnedAt: new Date('2024-01-15')
    },
    {
      id: '2',
      name: 'Life Saver',
      description: 'Saved 5 lives through donations',
      icon: 'heart',
      color: 'bg-red-500',
      earnedAt: new Date('2024-03-20')
    }
  ];

  const badges = (user as any)?.badges?.length > 0 ? (user as any).badges : demoBadges;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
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
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="text-center mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
              <p className="text-gray-600">{(user as any)?.bloodGroup} Blood Group</p>
              <div className="flex items-center justify-center space-x-2 mt-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">{(user as any)?.availabilityStatus}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Points</p>
                  <p className="text-xl font-bold text-yellow-600">{(user as any)?.points || 0}</p>
                </div>
                <Award className="text-yellow-600" size={24} />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Donations</p>
                  <p className="text-xl font-bold text-red-600">{(user as any)?.donationHistory?.length || 0}</p>
                </div>
                <Heart className="text-red-600" size={24} />
              </div>

              <div className="p-3 bg-purple-50 rounded-lg text-center">
                <p className="text-sm text-gray-600">Current Rank</p>
                <p className="text-lg font-bold text-purple-600">{(user as any)?.rank || 'New Member'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <User size={16} />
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <Phone size={16} />
                    <span>{(user as any)?.contact || 'Not provided'}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Group</label>
                <div className="flex items-center space-x-2 text-gray-900">
                  <Heart size={16} />
                  <span className="font-semibold text-red-600">{(user as any)?.bloodGroup}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    min="18"
                    max="65"
                  />
                ) : (
                  <div className="flex items-center space-x-2 text-gray-900">
                    <Calendar size={16} />
                    <span>{(user as any)?.age || 'Not provided'} years</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                {isEditing ? (
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                ) : (
                  <div className="text-gray-900">
                    <span>{(user as any)?.gender || 'Not provided'}</span>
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              ) : (
                <div className="flex items-start space-x-2 text-gray-900">
                  <MapPin size={16} className="mt-1" />
                  <span>{user?.location?.address || (user as any)?.address || 'Not provided'}</span>
                </div>
              )}
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Medical Conditions</label>
              {isEditing ? (
                <textarea
                  value={formData.diseases}
                  onChange={(e) => setFormData({ ...formData, diseases: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Any medical conditions or diseases"
                />
              ) : (
                <div className="text-gray-900">
                  <span>{(user as any)?.diseases || 'None reported'}</span>
                </div>
              )}
            </div>
          </div>

          {/* Badges Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Earned Badges</h3>
            
            {badges.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {badges.map((badge: any) => (
                  <div key={badge.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                    <div className={`w-12 h-12 ${badge.color} rounded-full flex items-center justify-center`}>
                      <Award className="text-white" size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{badge.name}</h4>
                      <p className="text-sm text-gray-600">{badge.description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Earned on {new Date(badge.earnedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No badges earned yet. Start donating to earn your first badge!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorProfilePage;