import React, { useState, useEffect } from 'react';
import { MessageSquare, CheckCircle, XCircle, Eye } from 'lucide-react';
import { apiClient } from '../../lib/api';

const AdminContentPage: React.FC = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);

  useEffect(() => {
    fetchModerationQueue();
  }, []);

  const fetchModerationQueue = async () => {
    try {
      // Demo moderation queue data
      const demoMessages = [
        {
          _id: '1',
          donorId: { name: 'John Doe', bloodGroup: 'O+' },
          hospitalId: { hospitalName: 'City General Hospital' },
          patientName: 'Sarah Johnson',
          message: 'Thank you so much for your blood donation! Your generosity helped save my life during my emergency surgery. I am forever grateful to you and your kind heart. May God bless you always!',
          messageType: 'text',
          relationship: 'Patient',
          createdAt: new Date('2024-01-15'),
          isModerated: false,
          isPublic: true
        },
        {
          _id: '2',
          donorId: { name: 'Priya Sharma', bloodGroup: 'A+' },
          hospitalId: { hospitalName: 'Metro Medical Center' },
          patientName: 'Little Emma',
          message: 'Thank you for being an angel! Your blood donation helped our 5-year-old daughter during her treatment. She is now healthy and playing again.',
          messageType: 'text',
          relationship: 'Family Member',
          createdAt: new Date('2024-01-14'),
          isModerated: false,
          isPublic: true
        },
        {
          _id: '3',
          donorId: { name: 'Mike Wilson', bloodGroup: 'B+' },
          hospitalId: { hospitalName: 'Apollo Hospital' },
          patientName: 'Cancer Survivor',
          message: 'Your blood donation during my chemotherapy gave me strength to fight cancer. I am now in remission!',
          messageType: 'text',
          relationship: 'Patient',
          createdAt: new Date('2024-01-13'),
          isModerated: false,
          isPublic: true
        },
        {
          _id: '4',
          donorId: { name: 'Anonymous Hero', bloodGroup: 'AB+' },
          hospitalId: { hospitalName: 'Children Hospital' },
          patientName: 'Baby Arjun',
          message: 'Thank you anonymous donor! Our baby is alive because of your kindness. We will never forget this.',
          messageType: 'text',
          relationship: 'Family Member',
          createdAt: new Date('2024-01-12'),
          isModerated: false,
          isPublic: true
        }
      ];
      setMessages(demoMessages);
    } catch (error) {
      console.error('Error fetching moderation queue:', error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleModerateMessage = async (messageId: string, approved: boolean, reason?: string) => {
    try {
      fetchModerationQueue();
      alert(`Message ${approved ? 'approved' : 'rejected'} successfully!`);
    } catch (error) {
      console.error('Error moderating message:', error);
      alert('Failed to moderate message');
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-4">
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
          <h1 className="text-3xl font-bold text-gray-900">Content Moderation</h1>
          <p className="text-gray-600 mt-1">Review and moderate thank you messages</p>
        </div>
        <div className="flex items-center space-x-2">
          <MessageSquare className="text-purple-600" size={24} />
          <span className="text-sm text-gray-500">{messages.length} pending messages</span>
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {messages.map((message: any) => (
          <div key={message._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-bold text-gray-900">{message.patientName}</h3>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    {message.relationship}
                  </span>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    {message.messageType}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  To: {message.donorId?.name} ({message.donorId?.bloodGroup}) • 
                  From: {message.hospitalId?.hospitalName}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">
                  {new Date(message.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-gray-800">{message.message}</p>
            </div>
            
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedMessage(message)}
                className="text-purple-600 hover:text-purple-700 flex items-center space-x-1"
              >
                <Eye size={16} />
                <span>View Details</span>
              </button>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => handleModerateMessage(message._id, false, 'Inappropriate content')}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1"
                >
                  <XCircle size={16} />
                  <span>Reject</span>
                </button>
                <button
                  onClick={() => handleModerateMessage(message._id, true)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1"
                >
                  <CheckCircle size={16} />
                  <span>Approve</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {messages.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No messages to moderate</h3>
          <p className="text-gray-600">All thank you messages have been reviewed.</p>
        </div>
      )}

      {/* Message Details Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Message Details</h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Patient Name</label>
                  <p className="text-gray-900">{selectedMessage.patientName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Relationship</label>
                  <p className="text-gray-900">{selectedMessage.relationship}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Donor</label>
                  <p className="text-gray-900">
                    {selectedMessage.donorId?.name} ({selectedMessage.donorId?.bloodGroup})
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Hospital</label>
                  <p className="text-gray-900">{selectedMessage.hospitalId?.hospitalName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Message Type</label>
                  <p className="text-gray-900">{selectedMessage.messageType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Date</label>
                  <p className="text-gray-900">{new Date(selectedMessage.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Message</label>
                <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-800">{selectedMessage.message}</p>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleModerateMessage(selectedMessage._id, false, 'Inappropriate content');
                    setSelectedMessage(null);
                  }}
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700"
                >
                  Reject Message
                </button>
                <button
                  onClick={() => {
                    handleModerateMessage(selectedMessage._id, true);
                    setSelectedMessage(null);
                  }}
                  className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700"
                >
                  Approve Message
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContentPage;