import React, { useState, useEffect } from 'react';
import { AlertTriangle, Eye, Shield, Users, Activity } from 'lucide-react';
import { apiClient } from '../../lib/api';

const AdminMonitoringPage: React.FC = () => {
  const [suspiciousActivities, setSuspiciousActivities] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuspiciousActivities();
  }, []);

  const fetchSuspiciousActivities = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getSuspiciousActivities();
      setSuspiciousActivities(response);
    } catch (error) {
      console.error('Error fetching suspicious activities:', error);
      // Use demo data if API fails
      setSuspiciousActivities({
        duplicateContacts: 3,
        suspiciousHospitals: 2,
        unrespondedRequests: 5,
        details: {
          duplicateContacts: [
            {
              _id: '+91-9876543210',
              count: 2,
              users: [
                { name: 'John Doe', email: 'john@example.com', createdAt: new Date('2024-01-15') },
                { name: 'Johnny Doe', email: 'johnny@example.com', createdAt: new Date('2024-01-16') }
              ]
            }
          ],
          suspiciousHospitals: [
            {
              hospitalName: 'Fake Medical Center',
              email: 'fake@medical.com',
              registrationNumber: 'FAKE001',
              verificationStatus: 'Rejected',
              govtRegistryMatch: false
            }
          ],
          unrespondedRequests: [
            {
              patientName: 'Emergency Patient',
              bloodGroup: 'O+',
              urgency: 'Critical',
              hospital: 'City Hospital',
              createdAt: new Date('2024-01-10'),
              respondedDonors: []
            }
          ]
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const monitoringCards = [
    {
      title: 'Duplicate Contacts',
      count: suspiciousActivities.duplicateContacts || 0,
      description: 'Users with same contact number',
      color: 'bg-yellow-50 border-yellow-200',
      textColor: 'text-yellow-700',
      icon: Users
    },
    {
      title: 'Suspicious Hospitals',
      count: suspiciousActivities.suspiciousHospitals || 0,
      description: 'Hospitals with verification issues',
      color: 'bg-red-50 border-red-200',
      textColor: 'text-red-700',
      icon: Shield
    },
    {
      title: 'Unresponded Requests',
      count: suspiciousActivities.unrespondedRequests || 0,
      description: 'Emergency requests with no responses',
      color: 'bg-orange-50 border-orange-200',
      textColor: 'text-orange-700',
      icon: AlertTriangle
    }
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">Activity Monitoring</h1>
          <p className="text-gray-600 mt-1">Monitor suspicious activities and system security</p>
        </div>
        <div className="flex items-center space-x-2">
          <Activity className="text-purple-600" size={24} />
          <span className="text-sm text-gray-500">Real-time monitoring</span>
        </div>
      </div>

      {/* Monitoring Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {monitoringCards.map((card, index) => (
          <div key={index} className={`rounded-xl p-6 border ${card.color}`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-full bg-white`}>
                <card.icon className={card.textColor} size={24} />
              </div>
              <span className={`text-2xl font-bold ${card.textColor}`}>
                {card.count}
              </span>
            </div>
            <h3 className={`font-semibold ${card.textColor} mb-1`}>{card.title}</h3>
            <p className="text-sm text-gray-600">{card.description}</p>
          </div>
        ))}
      </div>

      {/* Detailed Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Duplicate Contacts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Duplicate Contact Numbers</h2>
          </div>
          <div className="p-6">
            {suspiciousActivities.details?.duplicateContacts?.length > 0 ? (
              <div className="space-y-4">
                {suspiciousActivities.details.duplicateContacts.map((duplicate: any, index: number) => (
                  <div key={index} className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-900">{duplicate._id}</span>
                      <span className="text-sm text-yellow-700">{duplicate.count} accounts</span>
                    </div>
                    <div className="space-y-2">
                      {duplicate.users.map((user: any, userIndex: number) => (
                        <div key={userIndex} className="flex items-center justify-between text-sm">
                          <span>{user.name} ({user.email})</span>
                          <span className="text-gray-500">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No duplicate contacts found</p>
            )}
          </div>
        </div>

        {/* Suspicious Hospitals */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Suspicious Hospitals</h2>
          </div>
          <div className="p-6">
            {suspiciousActivities.details?.suspiciousHospitals?.length > 0 ? (
              <div className="space-y-4">
                {suspiciousActivities.details.suspiciousHospitals.map((hospital: any, index: number) => (
                  <div key={index} className="border border-red-200 rounded-lg p-4 bg-red-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-900">{hospital.hospitalName}</span>
                      <span className="text-sm text-red-700">{hospital.verificationStatus}</span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Email: {hospital.email}</p>
                      <p>Registration: {hospital.registrationNumber}</p>
                      <p>Registry Match: {hospital.govtRegistryMatch ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No suspicious hospitals found</p>
            )}
          </div>
        </div>
      </div>

      {/* Unresponded Emergency Requests */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Unresponded Emergency Requests</h2>
        </div>
        <div className="p-6">
          {suspiciousActivities.details?.unrespondedRequests?.length > 0 ? (
            <div className="space-y-4">
              {suspiciousActivities.details.unrespondedRequests.map((request: any, index: number) => (
                <div key={index} className="border border-orange-200 rounded-lg p-4 bg-orange-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900">{request.patientName}</span>
                    <span className="text-sm text-orange-700">{request.urgency}</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Blood Group: {request.bloodGroup}</p>
                    <p>Hospital: {request.hospital}</p>
                    <p>Created: {new Date(request.createdAt).toLocaleDateString()}</p>
                    <p>Responses: {request.respondedDonors?.length || 0}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">All emergency requests have responses</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminMonitoringPage;