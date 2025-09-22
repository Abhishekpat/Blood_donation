import React, { useState } from 'react';
import { Heart, MessageCircle, ThumbsUp, Calendar, User } from 'lucide-react';

const ThankYouWallPage: React.FC = () => {
  const [filter, setFilter] = useState('all');

  // Demo thank you messages data
  const messages = [
    {
      id: '1',
      donorId: { name: 'John Doe', bloodGroup: 'O+' },
      patientName: 'Sarah Johnson',
      message: 'Thank you so much for your blood donation! Your generosity helped save my life during my emergency surgery. I am forever grateful to you and your kind heart. May God bless you always!',
      messageType: 'text',
      hospital: 'City General Hospital',
      hospitalId: 'hospital-1',
      donationDate: new Date('2024-01-15'),
      bloodGroup: 'O+',
      relationship: 'Patient',
      isModerated: true,
      isPublic: true,
      likes: ['user1', 'user2'],
      createdAt: new Date('2024-01-16')
    },
    {
      id: '2',
      donorId: { name: 'Priya Sharma', bloodGroup: 'A+' },
      patientName: 'Little Emma',
      message: 'Thank you for being an angel! Your blood donation helped our 5-year-old daughter during her treatment. She is now healthy and playing again. You gave us hope when we needed it most.',
      messageType: 'text',
      hospital: 'Metro Medical Center',
      hospitalId: 'hospital-2',
      donationDate: new Date('2023-12-10'),
      bloodGroup: 'A+',
      relationship: 'Family Member',
      isModerated: true,
      isPublic: true,
      likes: ['user1', 'user3'],
      createdAt: new Date('2023-12-11')
    },
    {
      id: '3',
      donorId: { name: 'Mike Wilson', bloodGroup: 'B+' },
      patientName: 'Rajesh Uncle',
      message: 'Words cannot express how grateful we are for your blood donation. My father is recovering well after his surgery thanks to donors like you. You are truly a lifesaver!',
      messageType: 'text',
      hospital: 'Apollo Hospital',
      hospitalId: 'hospital-3',
      donationDate: new Date('2024-01-08'),
      bloodGroup: 'B+',
      relationship: 'Family Member',
      isModerated: true,
      isPublic: true,
      likes: ['user2', 'user4', 'user5'],
      createdAt: new Date('2024-01-09')
    },
    {
      id: '4',
      donorId: { name: 'Anonymous Donor', bloodGroup: 'AB+' },
      patientName: 'Cancer Patient',
      message: 'Thank you anonymous hero! Your blood donation during my chemotherapy treatment gave me strength to fight cancer. I am now in remission and living life to the fullest.',
      messageType: 'text',
      hospital: 'Cancer Research Center',
      hospitalId: 'hospital-4',
      donationDate: new Date('2024-01-05'),
      bloodGroup: 'AB+',
      relationship: 'Patient',
      isModerated: true,
      isPublic: true,
      likes: ['user1', 'user2', 'user3', 'user4'],
      createdAt: new Date('2024-01-06')
    }
  ];

  const filteredMessages = messages.filter(message => {
    if (filter === 'all') return true;
    if (filter === 'recent') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return new Date(message.createdAt) > oneWeekAgo;
    }
    return message.messageType === filter;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Thank You Wall</h1>
        <p className="text-gray-600">Heartfelt messages from patients and families whose lives you've touched</p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: 'All Messages' },
            { key: 'recent', label: 'Recent' },
            { key: 'text', label: 'Text Messages' }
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

      {/* Messages */}
      <div className="space-y-6">
        {filteredMessages.map((message) => (
          <div key={message.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-red-600 rounded-full flex items-center justify-center text-white font-semibold">
                {message.patientName.charAt(0)}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{message.patientName}</h3>
                    <p className="text-sm text-gray-600">
                      To {message.donorId?.name || 'Anonymous'} ({message.donorId?.bloodGroup || 'Unknown'}) • {message.relationship}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">{message.hospital}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(message.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-gray-800 leading-relaxed">{message.message}</p>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button className="flex items-center space-x-2 text-gray-600 hover:text-red-600 transition-colors">
                      <ThumbsUp size={16} />
                      <span className="text-sm">{message.likes?.length || 0} likes</span>
                    </button>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <MessageCircle size={16} />
                      <span className="text-sm">{message.messageType}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-gray-500">
                    <Calendar size={14} />
                    <span className="text-xs">
                      {new Date(message.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredMessages.length === 0 && (
        <div className="text-center py-12">
          <Heart className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No messages found</h3>
          <p className="text-gray-600">
            {filter === 'all' 
              ? 'Start donating blood to receive heartfelt thank you messages!' 
              : 'Try changing the filter to see more messages.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default ThankYouWallPage;