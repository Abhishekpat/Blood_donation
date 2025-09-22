import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, MapPin, Clock, Phone, User, Check, X } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { apiClient } from '../../lib/api';

const DonorNotificationPage: React.FC = () => {
  const { user } = useUser();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [responseHistory, setResponseHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState<string | null>(null);

  useEffect(() => {
    fetchNotifications();
    fetchResponseHistory();
    
    // Simulate receiving notifications for demo
    const interval = setInterval(() => {
      simulateNotification();
    }, 30000); // Every 30 seconds for demo

    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      // Demo notifications matching donor's blood group
      const demoNotifications = [
        {
          id: '1',
          patientName: 'Emergency Patient - John',
          bloodGroup: (user as any)?.bloodGroup || 'O+',
          unitsNeeded: 2,
          urgency: 'Critical',
          hospital: 'City Emergency Hospital',
          hospitalId: 'hospital-1',
          location: {
            city: user?.location?.city || 'Mumbai',
            state: user?.location?.state || 'Maharashtra',
            coordinates: { lat: 19.0760, lng: 72.8777 }
          },
          contactPerson: 'Dr. Emergency',
          contactNumber: '+91-9999999999',
          description: 'Urgent blood requirement for emergency surgery. Patient in critical condition.',
          status: 'Active',
          radiusKm: 5,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
          respondedDonors: []
        },
        {
          id: '2',
          patientName: 'Surgery Patient - Maria',
          bloodGroup: (user as any)?.bloodGroup || 'O+',
          unitsNeeded: 1,
          urgency: 'Urgent',
          hospital: 'Metro Medical Center',
          hospitalId: 'hospital-2',
          location: {
            city: user?.location?.city || 'Mumbai',
            state: user?.location?.state || 'Maharashtra',
            coordinates: { lat: 19.0760, lng: 72.8777 }
          },
          contactPerson: 'Dr. Surgical',
          contactNumber: '+91-8888888888',
          description: 'Scheduled surgery tomorrow. Need blood units as backup.',
          status: 'Active',
          radiusKm: 10,
          createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
          expiresAt: new Date(Date.now() + 18 * 60 * 60 * 1000), // 18 hours from now
          respondedDonors: []
        }
      ];
      
      setNotifications(demoNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchResponseHistory = async () => {
    try {
      // Demo response history
      const demoHistory = [
        {
          id: '1',
          patientName: 'Previous Patient 1',
          bloodGroup: (user as any)?.bloodGroup || 'O+',
          unitsNeeded: 1,
          hospital: 'City General Hospital',
          responseStatus: 'Interested',
          respondedAt: new Date('2024-01-10')
        },
        {
          id: '2',
          patientName: 'Previous Patient 2',
          bloodGroup: (user as any)?.bloodGroup || 'O+',
          unitsNeeded: 2,
          hospital: 'Metro Medical Center',
          responseStatus: 'Not Available',
          respondedAt: new Date('2024-01-08')
        }
      ];
      setResponseHistory(demoHistory);
    } catch (error) {
      console.error('Error fetching response history:', error);
      setResponseHistory([]);
    }
  };

  const simulateNotification = () => {
    // Simulate receiving a new emergency notification
    const demoNotification = {
      id: `demo-${Date.now()}`,
      patientName: 'Emergency Patient',
      bloodGroup: (user as any)?.bloodGroup,
      unitsNeeded: Math.floor(Math.random() * 3) + 1,
      urgency: ['Critical', 'Urgent'][Math.floor(Math.random() * 2)],
      hospital: 'City Emergency Hospital',
      hospitalId: 'demo-hospital',
      location: {
        city: user?.location?.city || 'Mumbai',
        state: user?.location?.state || 'Maharashtra',
        coordinates: { lat: 19.0760, lng: 72.8777 }
      },
      contactPerson: 'Dr. Emergency',
      contactNumber: '+91-9999999999',
      description: 'Urgent blood requirement for emergency surgery',
      status: 'Active',
      radiusKm: 5,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
      respondedDonors: []
    };

    // Show browser notification if supported
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('🚨 Emergency Blood Request!', {
        body: `${demoNotification.patientName} needs ${demoNotification.unitsNeeded} units of ${demoNotification.bloodGroup} blood at ${demoNotification.hospital}`,
        icon: '/favicon.ico'
      });
    }

    // Show alert popup
    const shouldRespond = window.confirm(
      `🚨 EMERGENCY BLOOD REQUEST 🚨\n\n` +
      `Patient: ${demoNotification.patientName}\n` +
      `Blood Group: ${demoNotification.bloodGroup}\n` +
      `Units Needed: ${demoNotification.unitsNeeded}\n` +
      `Urgency: ${demoNotification.urgency}\n` +
      `Hospital: ${demoNotification.hospital}\n` +
      `Contact: ${demoNotification.contactPerson} (${demoNotification.contactNumber})\n\n` +
      `You are a matching donor within 5km radius!\n\n` +
      `Would you like to respond to this emergency request?`
    );

    if (shouldRespond) {
      // Add to notifications list
      setNotifications(prev => [demoNotification, ...prev]);
      
      // Auto-respond as interested
      setTimeout(() => {
        handleRespond(demoNotification.id, 'Interested');
      }, 1000);
    }
  };

  const handleRespond = async (requestId: string, status: 'Interested' | 'Not Available') => {
    try {
      setResponding(requestId);
      
      const request = notifications.find(n => n.id === requestId);
      if (!request) return;

      await apiClient.respondToRequest(requestId, {
        status,
        message: status === 'Interested' 
          ? 'I am available to donate blood. Please contact me.' 
          : 'Sorry, I am not available at this time.'
      });

      // Remove from notifications and add to history
      setNotifications(prev => prev.filter(n => n.id !== requestId));
      setResponseHistory(prev => [{
        ...request,
        responseStatus: status,
        respondedAt: new Date()
      }, ...prev]);

      if (status === 'Interested') {
        alert(`Thank you for responding!\n\nYour response has been sent to ${request.hospital}.\nContact Person: ${request.contactPerson}\nPhone: ${request.contactNumber}\n\nThey will contact you shortly with further instructions.`);
      } else {
        alert('Your response has been recorded. Thank you for letting us know.');
      }

    } catch (error) {
      console.error('Response error:', error);
      alert('Failed to send response. Please try again.');
    } finally {
      setResponding(null);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'Critical': return 'bg-red-100 text-red-700 border-red-200';
      case 'Urgent': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getTimeLeft = (expiresAt: Date) => {
    const now = new Date();
    const timeLeft = new Date(expiresAt).getTime() - now.getTime();
    const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hoursLeft > 0) {
      return `${hoursLeft}h ${minutesLeft}m left`;
    } else if (minutesLeft > 0) {
      return `${minutesLeft}m left`;
    } else {
      return 'Expired';
    }
  };

  // Request notification permission on component mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blood Request Notifications</h1>
          <p className="text-gray-600 mt-1">Emergency requests matching your blood group ({(user as any)?.bloodGroup})</p>
        </div>
        <div className="flex items-center space-x-2">
          <Bell className="text-red-600" size={24} />
          <span className="text-sm text-gray-500">{notifications.length} active notifications</span>
        </div>
      </div>

      {/* Availability Status */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Your Availability Status</h2>
            <p className="text-gray-600">Current status: <span className="font-semibold text-green-600">{(user as any)?.availabilityStatus}</span></p>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${
              (user as any)?.availabilityStatus === 'Available' ? 'bg-green-500' : 'bg-yellow-500'
            }`}></div>
            <span className="text-sm text-gray-600">
              {(user as any)?.availabilityStatus === 'Available' ? 'Ready to donate' : 'Not available'}
            </span>
          </div>
        </div>
      </div>

      {/* Active Notifications */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Active Emergency Requests</h2>
        
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div key={notification.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <AlertTriangle className="text-red-600" size={20} />
                    <h3 className="text-xl font-bold text-gray-900">{notification.patientName}</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getUrgencyColor(notification.urgency)}`}>
                      {notification.urgency}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-3">{notification.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-red-600">{notification.bloodGroup}</div>
                  <div className="text-sm text-gray-500">{notification.unitsNeeded} units needed</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin size={16} className="mr-2" />
                  <span>{notification.hospital}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock size={16} className="mr-2" />
                  <span>{getTimeLeft(new Date(notification.expiresAt))}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Phone size={16} className="mr-2" />
                  <span>{notification.contactNumber}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <User size={16} className="mr-2" />
                  <span>{notification.contactPerson}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Received {new Date(notification.createdAt).toLocaleString()}
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleRespond(notification.id, 'Not Available')}
                    disabled={responding === notification.id}
                    className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 flex items-center space-x-2"
                  >
                    <X size={16} />
                    <span>Not Available</span>
                  </button>
                  <button
                    onClick={() => handleRespond(notification.id, 'Interested')}
                    disabled={responding === notification.id}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
                  >
                    {responding === notification.id ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Responding...</span>
                      </>
                    ) : (
                      <>
                        <Check size={16} />
                        <span>I Can Help</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <Bell className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No active notifications</h3>
            <p className="text-gray-600">
              You'll be notified when there are emergency blood requests matching your blood group.
            </p>
          </div>
        )}
      </div>

      {/* Response History */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Response History</h2>
        
        {responseHistory.length > 0 ? (
          <div className="space-y-3">
            {responseHistory.map((response, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">{response.patientName}</h4>
                    <p className="text-sm text-gray-600">
                      {response.hospital} • {response.bloodGroup} • {response.unitsNeeded} units
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      response.responseStatus === 'Interested' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {response.responseStatus}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(response.respondedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-white rounded-xl shadow-sm border border-gray-100">
            <Clock className="mx-auto text-gray-400 mb-2" size={32} />
            <p className="text-gray-500 text-sm">No response history yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DonorNotificationPage;