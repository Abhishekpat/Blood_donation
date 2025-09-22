import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, AlertTriangle, Award, MapPin, Clock, Heart, TrendingUp } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const DonorDashboard: React.FC = () => {
  const { user } = useUser();

  // Demo data for upcoming camps
  const upcomingCamps = [
    {
      id: '1',
      title: 'Blood Donation Camp at Community Hall',
      organizer: 'Red Cross Society',
      date: new Date('2024-12-15'),
      startTime: '09:00',
      endTime: '17:00',
      location: { city: 'Mumbai', state: 'Maharashtra' }
    },
    {
      id: '2',
      title: 'Corporate Blood Drive - Tech Park',
      organizer: 'IT Companies Association',
      date: new Date('2024-12-20'),
      startTime: '10:00',
      endTime: '16:00',
      location: { city: 'Bangalore', state: 'Karnataka' }
    }
  ];

  // Demo data for emergency requests
  const activeRequests = [
    {
      id: '1',
      patientName: 'Rajesh Kumar',
      bloodGroup: 'O+',
      unitsNeeded: 2,
      urgency: 'Critical',
      hospital: 'City General Hospital',
      expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000)
    },
    {
      id: '2',
      patientName: 'Priya Singh',
      bloodGroup: 'A+',
      unitsNeeded: 1,
      urgency: 'Urgent',
      hospital: 'Metro Medical Center',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  ];

  // Demo data for user groups
  const myGroups = [
    {
      id: '1',
      name: 'Youth Red Cross Volunteers',
      type: 'Community',
      members: 25,
      totalDonations: 45
    }
  ];

  const nextDonationEligible = new Date();
  nextDonationEligible.setMonth(nextDonationEligible.getMonth() + 3);

  const stats = [
    {
      icon: Heart,
      label: 'Total Donations',
      value: (user as any)?.donationHistory?.length || 0,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      icon: Award,
      label: 'Points Earned',
      value: (user as any)?.points || 0,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      icon: Users,
      label: 'Groups Joined',
      value: myGroups.length,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: TrendingUp,
      label: 'Current Rank',
      value: (user as any)?.rank || 'New Member',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      isText: true
    }
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-red-600 to-pink-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
            <p className="text-red-100 mb-4">
              Your next donation eligibility: {nextDonationEligible.toLocaleDateString()}
            </p>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <span className="text-sm">{(user as any)?.availabilityStatus}</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin size={16} />
                <span className="text-sm">{user?.location.city}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{(user as any)?.bloodGroup}</div>
            <div className="text-red-200 text-sm">Blood Group</div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color} mt-1`}>
                  {stat.isText ? stat.value : stat.value.toLocaleString()}
                </p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-full`}>
                <stat.icon className={stat.color} size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Blood Camps */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Upcoming Blood Camps</h2>
              <Calendar className="text-gray-400" size={20} />
            </div>
          </div>
          <div className="p-6">
            {upcomingCamps.length > 0 ? (
              <div className="space-y-4">
                {upcomingCamps.slice(0, 3).map(camp => (
                  <div key={camp.id} className="border-l-4 border-red-500 pl-4">
                    <h3 className="font-semibold text-gray-900">{camp.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{camp.organizer}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar size={12} />
                        <span>{new Date(camp.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock size={12} />
                        <span>{camp.startTime} - {camp.endTime}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin size={12} />
                        <span>{camp.location.city}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <Link to="/donor/camps" className="block w-full mt-4 text-red-600 hover:text-red-700 text-sm font-medium text-center">
                  View All Camps →
                </Link>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No upcoming blood camps</p>
            )}
          </div>
        </div>

        {/* Emergency Blood Requests */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Emergency Requests</h2>
              <AlertTriangle className="text-red-500" size={20} />
            </div>
          </div>
          <div className="p-6">
            {activeRequests.length > 0 ? (
              <div className="space-y-4">
                {activeRequests.slice(0, 3).map(request => (
                  <div key={request.id} className={`border-l-4 pl-4 ${
                    request.urgency === 'Critical' ? 'border-red-600' : 
                    request.urgency === 'Urgent' ? 'border-orange-500' : 'border-yellow-500'
                  }`}>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-gray-900">{request.patientName}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        request.urgency === 'Critical' ? 'bg-red-100 text-red-700' : 
                        request.urgency === 'Urgent' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {request.urgency}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {request.bloodGroup} • {request.unitsNeeded} units needed
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <MapPin size={12} />
                        <span>{request.hospital}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock size={12} />
                        <span>{Math.round((new Date(request.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60))}h left</span>
                      </div>
                    </div>
                  </div>
                ))}
                <Link to="/donor/emergency" className="block w-full mt-4 text-red-600 hover:text-red-700 text-sm font-medium text-center">
                  View All Requests →
                </Link>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No active emergency requests</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity & Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Donations */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Recent Donations</h2>
          </div>
          <div className="p-6">
            {(user as any)?.donationHistory?.length > 0 || true ? (
              <div className="space-y-4">
                {((user as any)?.donationHistory || [
                  {
                    id: '1',
                    hospital: 'City General Hospital',
                    date: new Date('2024-01-15'),
                    pointsEarned: 250,
                    unitsContributed: 1
                  },
                  {
                    id: '2',
                    hospital: 'Metro Medical Center',
                    date: new Date('2024-04-20'),
                    pointsEarned: 250,
                    unitsContributed: 1
                  }
                ]).slice(0, 3).map((donation: any) => (
                  <div key={donation.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-gray-900">{donation.hospital}</h3>
                      <p className="text-sm text-gray-600">{new Date(donation.date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">+{donation.pointsEarned} pts</p>
                      <p className="text-xs text-gray-500">{donation.unitsContributed} unit(s)</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No donation history yet</p>
            )}
          </div>
        </div>

        {/* Earned Badges */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Earned Badges</h2>
          </div>
          <div className="p-6">
            {(user as any)?.badges?.length > 0 || true ? (
              <div className="grid grid-cols-2 gap-4">
                {((user as any)?.badges || [
                  {
                    id: '1',
                    name: 'First Donation',
                    description: 'Completed your first blood donation',
                    color: 'bg-yellow-500'
                  },
                  {
                    id: '2',
                    name: 'Life Saver',
                    description: 'Saved 5 lives through donations',
                    color: 'bg-red-500'
                  }
                ]).map((badge: any) => (
                  <div key={badge.id} className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className={`w-12 h-12 ${badge.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                      <Award className="text-white" size={24} />
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm">{badge.name}</h3>
                    <p className="text-xs text-gray-600 mt-1">{badge.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No badges earned yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;