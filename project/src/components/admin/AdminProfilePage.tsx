import React, { useState } from 'react';
import { User, Edit, Save, X, Mail, Shield, Calendar } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const AdminProfilePage: React.FC = () => {
  const { user, updateProfile } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || ''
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
      email: user?.email || ''
    });
    setIsEditing(false);
  };

  // Demo admin stats
  const adminStats = {
    totalActions: 156,
    usersVerified: 89,
    hospitalsVerified: 23,
    contentModerated: 44
  };

  const recentActions = [
    {
      id: '1',
      action: 'Verified Hospital',
      target: 'City General Hospital',
      timestamp: new Date('2024-01-15T10:30:00'),
      type: 'verification'
    },
    {
      id: '2',
      action: 'Moderated Content',
      target: 'Thank you message from John Doe',
      timestamp: new Date('2024-01-15T09:15:00'),
      type: 'moderation'
    },
    {
      id: '3',
      action: 'Verified Donor',
      target: 'Priya Sharma',
      timestamp: new Date('2024-01-14T16:45:00'),
      type: 'verification'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Admin Profile</h1>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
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
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
              <p className="text-gray-600">System Administrator</p>
              <div className="flex items-center justify-center space-x-2 mt-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Active</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Total Actions</p>
                  <p className="text-xl font-bold text-purple-600">{adminStats.totalActions}</p>
                </div>
                <Shield className="text-purple-600" size={24} />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Users Verified</p>
                  <p className="text-xl font-bold text-blue-600">{adminStats.usersVerified}</p>
                </div>
                <User className="text-blue-600" size={24} />
              </div>

              <div className="p-3 bg-green-50 rounded-lg text-center">
                <p className="text-sm text-gray-600">Account Status</p>
                <p className="text-lg font-bold text-green-600">Administrator</p>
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <div className="flex items-center space-x-2 text-gray-900">
                  <Shield size={16} />
                  <span>System Administrator</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Account Created</label>
                <div className="flex items-center space-x-2 text-gray-900">
                  <Calendar size={16} />
                  <span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Admin Statistics */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Admin Statistics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{adminStats.totalActions}</div>
                <div className="text-sm text-gray-600">Total Actions</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{adminStats.usersVerified}</div>
                <div className="text-sm text-gray-600">Users Verified</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{adminStats.hospitalsVerified}</div>
                <div className="text-sm text-gray-600">Hospitals Verified</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{adminStats.contentModerated}</div>
                <div className="text-sm text-gray-600">Content Moderated</div>
              </div>
            </div>
          </div>

          {/* Recent Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Actions</h3>
            
            <div className="space-y-4">
              {recentActions.map((action) => (
                <div key={action.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-semibold text-gray-900">{action.action}</h4>
                    <p className="text-sm text-gray-600">{action.target}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {action.timestamp.toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {action.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfilePage;