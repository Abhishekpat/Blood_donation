import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Building2, Heart, Calendar } from 'lucide-react';

const AdminAnalyticsPage: React.FC = () => {
  const [timeFilter, setTimeFilter] = useState('30d');

  // Demo analytics data
  const analytics = {
    totalDonors: 1247,
    activeDonors: 892,
    totalHospitals: 156,
    verifiedHospitals: 134,
    totalDonations: 3456,
    ongoingRequests: 23,
    upcomingCamps: 8,
    totalPoints: 864000
  };
  const analyticsCards = [
    {
      title: 'Total Donors',
      value: analytics.totalDonors,
      change: '+12%',
      changeType: 'positive',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Active Donors',
      value: analytics.activeDonors,
      change: '+8%',
      changeType: 'positive',
      icon: Heart,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'Total Hospitals',
      value: analytics.totalHospitals,
      change: '+5%',
      changeType: 'positive',
      icon: Building2,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total Donations',
      value: analytics.totalDonations,
      change: '+18%',
      changeType: 'positive',
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  // Enhanced demo chart data
  const donationTrends = [
    { month: 'Jan', donations: 45, donors: 38 },
    { month: 'Feb', donations: 52, donors: 42 },
    { month: 'Mar', donations: 48, donors: 40 },
    { month: 'Apr', donations: 61, donors: 48 },
    { month: 'May', donations: 55, donors: 45 },
    { month: 'Jun', donations: 67, donors: 52 },
    { month: 'Jul', donations: 73, donors: 58 },
    { month: 'Aug', donations: 69, donors: 55 },
    { month: 'Sep', donations: 81, donors: 64 },
    { month: 'Oct', donations: 78, donors: 62 },
    { month: 'Nov', donations: 85, donors: 68 },
    { month: 'Dec', donations: 92, donors: 74 }
  ];

  const bloodGroupDistribution = [
    { group: 'O+', count: 450, percentage: 35 },
    { group: 'A+', count: 320, percentage: 25 },
    { group: 'B+', count: 256, percentage: 20 },
    { group: 'AB+', count: 128, percentage: 10 },
    { group: 'O-', count: 64, percentage: 5 },
    { group: 'A-', count: 32, percentage: 2.5 },
    { group: 'B-', count: 20, percentage: 1.5 },
    { group: 'AB-', count: 10, percentage: 1 }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Comprehensive insights and statistics</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <BarChart3 className="text-purple-600" size={24} />
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {analyticsCards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className={`${card.bgColor} p-3 rounded-full`}>
                <card.icon className={card.color} size={24} />
              </div>
              <span className={`text-sm font-medium ${
                card.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
              }`}>
                {card.change}
              </span>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {card.value.toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donation Trends */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Donation Trends</h2>
          <div className="space-y-4">
            {donationTrends.map((data, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{data.month}</span>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">{data.donations} donations</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">{data.donors} donors</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Blood Group Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Blood Group Distribution</h2>
          <div className="space-y-3">
            {bloodGroupDistribution.map((data, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="font-semibold text-red-600 w-8">{data.group}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2 w-32">
                    <div 
                      className="bg-red-500 h-2 rounded-full" 
                      style={{ width: `${data.percentage}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-gray-900">{data.count}</span>
                  <span className="text-sm text-gray-500 ml-2">({data.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Calendar className="text-blue-600" size={24} />
            <h3 className="text-lg font-bold text-gray-900">Upcoming Events</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Blood Camps</span>
              <span className="font-semibold">{analytics.upcomingCamps}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Emergency Requests</span>
              <span className="font-semibold">{analytics.ongoingRequests}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Building2 className="text-green-600" size={24} />
            <h3 className="text-lg font-bold text-gray-900">Hospital Stats</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Verified</span>
              <span className="font-semibold">{analytics.verifiedHospitals}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pending</span>
              <span className="font-semibold">{analytics.totalHospitals - analytics.verifiedHospitals}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <TrendingUp className="text-purple-600" size={24} />
            <h3 className="text-lg font-bold text-gray-900">Growth Rate</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">New Donors</span>
              <span className="font-semibold text-green-600">+12%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Donations</span>
              <span className="font-semibold text-green-600">+18%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;