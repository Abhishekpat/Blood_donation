import React, { useState } from 'react';
import { Users, Plus, Search, MapPin, Calendar, Crown } from 'lucide-react';
import { apiClient } from '../../lib/api';

const DonorGroupsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [joining, setJoining] = useState<string | null>(null);
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    type: 'Community',
    isPrivate: false
  });

  // Demo groups data
  const groups = [
    {
      id: '1',
      name: 'Youth Red Cross Volunteers',
      description: 'Young volunteers dedicated to saving lives through blood donation',
      type: 'Community',
      createdBy: { name: 'John Doe' },
      members: [
        { userId: '1', role: 'Admin' },
        { userId: '2', role: 'Member' },
        { userId: '3', role: 'Member' }
      ],
      isPrivate: false,
      totalDonations: 45,
      groupPoints: 11250,
      location: { city: 'Mumbai', state: 'Maharashtra' }
    },
    {
      id: '2',
      name: 'Tech Company Blood Heroes',
      description: 'IT professionals coming together to donate blood regularly',
      type: 'Office',
      createdBy: { name: 'Priya Sharma' },
      members: [
        { userId: '2', role: 'Admin' },
        { userId: '3', role: 'Member' },
        { userId: '4', role: 'Member' },
        { userId: '5', role: 'Member' }
      ],
      isPrivate: false,
      totalDonations: 28,
      groupPoints: 7000,
      location: { city: 'Bangalore', state: 'Karnataka' }
    },
    {
      id: '3',
      name: 'Medical Students United',
      description: 'Medical students from various colleges united for blood donation',
      type: 'Community',
      createdBy: { name: 'Dr. Sarah Wilson' },
      members: [
        { userId: '6', role: 'Admin' },
        { userId: '7', role: 'Moderator' },
        { userId: '8', role: 'Member' }
      ],
      isPrivate: false,
      totalDonations: 67,
      groupPoints: 16750,
      location: { city: 'Delhi', state: 'Delhi' }
    },
    {
      id: '4',
      name: 'Family Blood Donors',
      description: 'Extended family members supporting each other through blood donation',
      type: 'Family',
      createdBy: { name: 'Amit Patel' },
      members: [
        { userId: '9', role: 'Admin' },
        { userId: '10', role: 'Member' }
      ],
      isPrivate: true,
      totalDonations: 12,
      groupPoints: 3000,
      location: { city: 'Ahmedabad', state: 'Gujarat' }
    }
  ];

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         group.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !filterType || group.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleJoinGroup = async (groupId: string) => {
    try {
      setJoining(groupId);
      const group = groups.find(g => g.id === groupId);
      if (group) {
        alert(`Successfully joined "${group.name}"!\n\nGroup Details:\nType: ${group.type}\nMembers: ${group.members.length}\nTotal Donations: ${group.totalDonations}\nGroup Points: ${group.groupPoints.toLocaleString()}\n\nYou can now participate in group activities and see member donation statistics.`);
      }
    } catch (error) {
      console.error('Join group error:', error);
      alert('Failed to join the group. Please try again.');
    } finally {
      setJoining(null);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setShowCreateGroup(false);
      setNewGroup({
        name: '',
        description: '',
        type: 'Community',
        isPrivate: false
      });
      alert('Group created successfully! You are now the admin of this group.');
    } catch (error) {
      console.error('Create group error:', error);
      alert('Failed to create the group. Please try again.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Donor Groups</h1>
          <p className="text-gray-600 mt-1">Join communities of blood donors and make a bigger impact together</p>
        </div>
        <button 
          onClick={() => setShowCreateGroup(true)}
          className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Create Group</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search groups by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">All Types</option>
            <option value="Community">Community</option>
            <option value="Office">Office</option>
            <option value="Family">Family</option>
            <option value="Friends">Friends</option>
            <option value="NGO">NGO</option>
          </select>
        </div>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGroups.map((group) => (
          <div key={group.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{group.name}</h3>
                  <p className="text-gray-600 text-sm line-clamp-2">{group.description}</p>
                </div>
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                  {group.type}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-gray-600">
                    <Users size={16} className="mr-2" />
                    <span>{group.members?.length || 0} members</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin size={16} className="mr-2" />
                    <span>{group.location?.city || 'Unknown'}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="text-gray-600">
                    <span className="font-semibold text-red-600">{group.totalDonations}</span> donations
                  </div>
                  <div className="text-gray-600">
                    <span className="font-semibold text-yellow-600">{group.groupPoints.toLocaleString()}</span> points
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Created by {group.createdBy?.name || 'Unknown'}
                </div>
                <button 
                  onClick={() => handleJoinGroup(group.id)}
                  disabled={joining === group.id}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {joining === group.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Joining...</span>
                    </>
                  ) : (
                    <span>Join Group</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredGroups.length === 0 && (
        <div className="text-center py-12">
          <Users className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No groups found</h3>
          <p className="text-gray-600">
            {searchTerm || filterType ? 'Try adjusting your search criteria' : 'Be the first to create a donor group!'}
          </p>
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateGroup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Create New Group</h2>
            </div>
            <form onSubmit={handleCreateGroup} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Group Name</label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newGroup.description}
                  onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Group Type</label>
                <select
                  value={newGroup.type}
                  onChange={(e) => setNewGroup({ ...newGroup, type: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="Community">Community</option>
                  <option value="Office">Office</option>
                  <option value="Family">Family</option>
                  <option value="Friends">Friends</option>
                  <option value="NGO">NGO</option>
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPrivate"
                  checked={newGroup.isPrivate}
                  onChange={(e) => setNewGroup({ ...newGroup, isPrivate: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor="isPrivate" className="text-sm text-gray-700">Make this group private</label>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateGroup(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors font-semibold"
                >
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonorGroupsPage;