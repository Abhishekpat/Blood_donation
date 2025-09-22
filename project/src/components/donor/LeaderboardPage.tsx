import React, { useState } from 'react';
import { Trophy, Medal, Award, Crown, TrendingUp, MapPin } from 'lucide-react';

const LeaderboardPage: React.FC = () => {
  const [filter, setFilter] = useState('global');

  // Demo leaderboard data
  const demoLeaderboard = [
    {
      id: '1',
      name: 'Dr. Rajesh Kumar',
      bloodGroup: 'O+',
      points: 5250,
      rank: 'Platinum Donor',
      donationHistory: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
      location: { city: 'Mumbai', state: 'Maharashtra' },
      position: 1
    },
    {
      id: '2',
      name: 'Priya Sharma',
      bloodGroup: 'A+',
      points: 4750,
      rank: 'Gold Donor',
      donationHistory: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
      location: { city: 'Delhi', state: 'Delhi' },
      position: 2
    },
    {
      id: '3',
      name: 'Amit Patel',
      bloodGroup: 'B+',
      points: 4250,
      rank: 'Gold Donor',
      donationHistory: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
      location: { city: 'Ahmedabad', state: 'Gujarat' },
      position: 3
    },
    {
      id: '4',
      name: 'Sarah Wilson',
      bloodGroup: 'AB+',
      points: 3750,
      rank: 'Gold Donor',
      donationHistory: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      location: { city: 'Bangalore', state: 'Karnataka' },
      position: 4
    },
    {
      id: '5',
      name: 'Mohammed Ali',
      bloodGroup: 'O-',
      points: 3250,
      rank: 'Gold Donor',
      donationHistory: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
      location: { city: 'Hyderabad', state: 'Telangana' },
      position: 5
    },
    {
      id: '6',
      name: 'Anjali Singh',
      bloodGroup: 'A-',
      points: 2750,
      rank: 'Silver Donor',
      donationHistory: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      location: { city: 'Pune', state: 'Maharashtra' },
      position: 6
    },
    {
      id: '7',
      name: 'Vikram Reddy',
      bloodGroup: 'B-',
      points: 2250,
      rank: 'Silver Donor',
      donationHistory: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      location: { city: 'Chennai', state: 'Tamil Nadu' },
      position: 7
    },
    {
      id: '8',
      name: 'Neha Gupta',
      bloodGroup: 'AB-',
      points: 1750,
      rank: 'Silver Donor',
      donationHistory: [1, 2, 3, 4, 5, 6, 7],
      location: { city: 'Kolkata', state: 'West Bengal' },
      position: 8
    }
  ];

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1: return <Crown className="text-yellow-500" size={24} />;
      case 2: return <Medal className="text-gray-400" size={24} />;
      case 3: return <Award className="text-amber-600" size={24} />;
      default: return <Trophy className="text-gray-400" size={20} />;
    }
  };

  const getRankColor = (rank: string) => {
    switch (rank) {
      case 'Platinum Donor': return 'text-purple-600 bg-purple-50';
      case 'Gold Donor': return 'text-yellow-600 bg-yellow-50';
      case 'Silver Donor': return 'text-gray-600 bg-gray-50';
      case 'Bronze Donor': return 'text-amber-600 bg-amber-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Donor Leaderboard</h1>
        <p className="text-gray-600">Celebrating our top blood donors and their life-saving contributions</p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'global', label: 'Global Ranking' },
            { key: 'city', label: 'My City' },
            { key: 'state', label: 'My State' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === tab.key
                  ? 'bg-red-100 text-red-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">Top 3 Heroes</h2>
        <div className="flex justify-center items-end space-x-8">
          {/* 2nd Place */}
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3">
              {demoLeaderboard[1].name.charAt(0)}
            </div>
            <div className="bg-gray-100 p-4 rounded-lg min-h-[120px] flex flex-col justify-between">
              <div>
                <Medal className="text-gray-400 mx-auto mb-2" size={32} />
                <h3 className="font-bold text-gray-900">{demoLeaderboard[1].name}</h3>
                <p className="text-sm text-gray-600">{demoLeaderboard[1].bloodGroup}</p>
              </div>
              <div className="mt-2">
                <p className="text-lg font-bold text-gray-600">{demoLeaderboard[1].points.toLocaleString()}</p>
                <p className="text-xs text-gray-500">points</p>
              </div>
            </div>
          </div>

          {/* 1st Place */}
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-3">
              {demoLeaderboard[0].name.charAt(0)}
            </div>
            <div className="bg-yellow-50 p-6 rounded-lg min-h-[140px] flex flex-col justify-between">
              <div>
                <Crown className="text-yellow-500 mx-auto mb-2" size={40} />
                <h3 className="font-bold text-gray-900">{demoLeaderboard[0].name}</h3>
                <p className="text-sm text-gray-600">{demoLeaderboard[0].bloodGroup}</p>
              </div>
              <div className="mt-2">
                <p className="text-xl font-bold text-yellow-600">{demoLeaderboard[0].points.toLocaleString()}</p>
                <p className="text-xs text-gray-500">points</p>
              </div>
            </div>
          </div>

          {/* 3rd Place */}
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3">
              {demoLeaderboard[2].name.charAt(0)}
            </div>
            <div className="bg-amber-50 p-4 rounded-lg min-h-[120px] flex flex-col justify-between">
              <div>
                <Award className="text-amber-600 mx-auto mb-2" size={32} />
                <h3 className="font-bold text-gray-900">{demoLeaderboard[2].name}</h3>
                <p className="text-sm text-gray-600">{demoLeaderboard[2].bloodGroup}</p>
              </div>
              <div className="mt-2">
                <p className="text-lg font-bold text-amber-600">{demoLeaderboard[2].points.toLocaleString()}</p>
                <p className="text-xs text-gray-500">points</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Leaderboard */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Complete Rankings</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {demoLeaderboard.map((donor, index) => (
            <div key={donor.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-12 h-12">
                  {getRankIcon(donor.position)}
                </div>
                
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {donor.name.charAt(0)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{donor.name}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="font-medium text-red-600">{donor.bloodGroup}</span>
                        <div className="flex items-center space-x-1">
                          <MapPin size={12} />
                          <span>{donor.location.city}, {donor.location.state}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="text-sm text-gray-600">Donations</p>
                          <p className="font-bold text-red-600">{donor.donationHistory.length}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Points</p>
                          <p className="font-bold text-gray-900">{donor.points.toLocaleString()}</p>
                        </div>
                        <div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRankColor(donor.rank)}`}>
                            {donor.rank}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
          <TrendingUp className="text-green-600 mx-auto mb-3" size={32} />
          <h3 className="font-bold text-gray-900 mb-1">Total Donors</h3>
          <p className="text-2xl font-bold text-green-600">1,247</p>
          <p className="text-sm text-gray-600">Active contributors</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
          <Trophy className="text-yellow-600 mx-auto mb-3" size={32} />
          <h3 className="font-bold text-gray-900 mb-1">Total Donations</h3>
          <p className="text-2xl font-bold text-yellow-600">3,456</p>
          <p className="text-sm text-gray-600">Lives saved</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
          <Award className="text-purple-600 mx-auto mb-3" size={32} />
          <h3 className="font-bold text-gray-900 mb-1">Total Points</h3>
          <p className="text-2xl font-bold text-purple-600">864K</p>
          <p className="text-sm text-gray-600">Community impact</p>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPage;