import React from 'react';
import { Users, Building2, AlertTriangle, BarChart3, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';

const AdminDashboard: React.FC = () => {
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

  const stats = [
    {
      icon: Users,
      label: 'Total Donors',
      value: analytics.totalDonors,
      change: '+12%',
      changeType: 'positive',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: Building2,
      label: 'Verified Hospitals',
      value: analytics.verifiedHospitals,
      change: '+5%',
      changeType: 'positive',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      icon: AlertTriangle,
      label: 'Active Requests',
      value: analytics.ongoingRequests,
      change: '-8%',
      changeType: 'negative',
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      icon: BarChart3,
      label: 'Total Donations',
      value: analytics.totalDonations,
      change: '+18%',
      changeType: 'positive',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  // Demo recent activity data
  const recentActivity = [
    {
      id: '1',
      type: 'hospital_verification',
      message: 'Metro General Hospital verified successfully',
      timestamp: '2 hours ago',
      status: 'completed'
    },
    {
      id: '2',
      type: 'donor_registration',
      message: '23 new donors registered today',
      timestamp: '4 hours ago',
      status: 'info'
    },
    {
      id: '3',
      type: 'spam_detection',
      message: 'Blocked 3 suspicious registration attempts',
      timestamp: '6 hours ago',
      status: 'warning'
    },
    {
      id: '4',
      type: 'content_moderation',
      message: '8 thank you messages moderated and approved',
      timestamp: '1 day ago',
      status: 'completed'
    },
    {
      id: '5',
      type: 'emergency_request',
      message: 'Critical blood request fulfilled in 2 hours',
      timestamp: '1 day ago',
      status: 'completed'
    }
  ];

  // Demo pending actions data
  const pendingActions = [
    {
      id: '1',
      type: 'Hospital Verification',
      description: 'Apollo Care Hospital - Registration pending review',
      priority: 'High',
      timeLeft: '2 hours'
    },
    {
      id: '2',
      type: 'Content Moderation',
      description: '12 thank you messages waiting for approval',
      priority: 'Medium',
      timeLeft: '1 day'
    },
    {
      id: '3',
      type: 'Donor Verification',
      description: '8 donor profiles flagged for review',
      priority: 'Low',
      timeLeft: '3 days'
    },
    {
      id: '4',
      type: 'Emergency Request Review',
      description: '2 emergency requests flagged as suspicious',
      priority: 'High',
      timeLeft: '4 hours'
    }
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-purple-100 mb-4">
          Monitor and manage the BloodLink platform
        </p>
        <div className="flex items-center space-x-6">
          <div className="text-center">
            <div className="text-2xl font-bold">{analytics.activeDonors}</div>
            <div className="text-purple-200 text-sm">Active Donors</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{analytics.upcomingCamps}</div>
            <div className="text-purple-200 text-sm">Upcoming Camps</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{(analytics.totalPoints / 1000000).toFixed(1)}M</div>
            <div className="text-purple-200 text-sm">Total Points</div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bgColor} p-3 rounded-full`}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <span className={`text-sm font-medium ${
                stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
              }`}>
                {stat.change}
              </span>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stat.value.toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map(activity => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.status === 'completed' ? 'bg-green-500' : 
                    activity.status === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.timestamp}</p>
                  </div>
                  <div className={`p-1 rounded-full ${
                    activity.status === 'completed' ? 'bg-green-100' : 
                    activity.status === 'warning' ? 'bg-yellow-100' : 'bg-blue-100'
                  }`}>
                    {activity.status === 'completed' ? (
                      <CheckCircle className="text-green-600" size={16} />
                    ) : activity.status === 'warning' ? (
                      <AlertTriangle className="text-yellow-600" size={16} />
                    ) : (
                      <Clock className="text-blue-600" size={16} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pending Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Pending Actions</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {pendingActions.map(action => (
                <div key={action.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{action.type}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      action.priority === 'High' ? 'bg-red-100 text-red-700' : 
                      action.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {action.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{action.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <Clock size={12} />
                      <span>Due in {action.timeLeft}</span>
                    </div>
                    <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                      Review →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">System Health</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="text-green-600" size={32} />
              </div>
              <h3 className="font-semibold text-gray-900">Platform Status</h3>
              <p className="text-sm text-green-600 mt-1">All systems operational</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="text-blue-600" size={32} />
              </div>
              <h3 className="font-semibold text-gray-900">Performance</h3>
              <p className="text-sm text-blue-600 mt-1">Response time: 245ms</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="text-purple-600" size={32} />
              </div>
              <h3 className="font-semibold text-gray-900">Active Users</h3>
              <p className="text-sm text-purple-600 mt-1">1,247 online now</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;