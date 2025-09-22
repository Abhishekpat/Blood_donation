import React, { useState } from 'react';
import { CheckCircle, User, Calendar, Award } from 'lucide-react';

const HospitalVerificationPage: React.FC = () => {
  const [selectedDonor, setSelectedDonor] = useState<string | null>(null);

  // Enhanced demo donors who have donated
  const donorsToVerify = [
    {
      id: '1',
      name: 'John Doe',
      bloodGroup: 'O+',
      donationDate: new Date('2024-01-15'),
      unitsContributed: 1,
      campaign: 'Emergency Request - Rajesh Kumar',
      verified: false,
      contact: '+91-9876543210',
      donorId: 'donor-1'
    },
    {
      id: '2',
      name: 'Priya Sharma',
      bloodGroup: 'A+',
      donationDate: new Date('2024-01-14'),
      unitsContributed: 1,
      campaign: 'Blood Camp - Community Hall',
      verified: false,
      contact: '+91-9876543211',
      donorId: 'donor-2'
    },
    {
      id: '3',
      name: 'Mike Johnson',
      bloodGroup: 'B+',
      donationDate: new Date('2024-01-13'),
      unitsContributed: 1,
      campaign: 'Emergency Request - Priya Singh',
      verified: true,
      contact: '+91-9876543212',
      donorId: 'donor-3'
    },
    {
      id: '4',
      name: 'Sarah Wilson',
      bloodGroup: 'AB+',
      donationDate: new Date('2024-01-12'),
      unitsContributed: 2,
      campaign: 'Emergency Request - Multiple Patients',
      verified: false,
      contact: '+91-9876543213',
      donorId: 'donor-4'
    },
    {
      id: '5',
      name: 'Amit Patel',
      bloodGroup: 'O-',
      donationDate: new Date('2024-01-11'),
      unitsContributed: 1,
      campaign: 'Blood Camp - Tech Park',
      verified: true,
      contact: '+91-9876543214',
      donorId: 'donor-5'
    },
    {
      id: '6',
      name: 'Anjali Singh',
      bloodGroup: 'A-',
      donationDate: new Date('2024-01-10'),
      unitsContributed: 1,
      campaign: 'Emergency Request - Baby Arjun',
      verified: false,
      contact: '+91-9876543215',
      donorId: 'donor-6'
    }
  ];

  const handleVerifyDonation = (donorId: string) => {
    const donor = donorsToVerify.find(d => d.id === donorId);
    if (donor) {
      alert(`Donation verified successfully!\n\nDonor: ${donor.name}\nBlood Group: ${donor.bloodGroup}\nUnits: ${donor.unitsContributed}\nPoints Awarded: ${donor.unitsContributed * 250}\n\nThe donor has been awarded points and their donation history has been updated.`);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Verify Donations</h1>
          <p className="text-gray-600 mt-1">Verify and award points for completed blood donations</p>
        </div>
        <div className="flex items-center space-x-2">
          <CheckCircle className="text-green-600" size={24} />
          <span className="text-sm text-gray-500">
            {donorsToVerify.filter(d => !d.verified).length} pending verifications
          </span>
        </div>
      </div>

      {/* Verification Cards */}
      <div className="space-y-4">
        {donorsToVerify.map((donor) => (
          <div key={donor.id} className={`bg-white rounded-xl shadow-sm border p-6 ${
            donor.verified ? 'border-green-200 bg-green-50' : 'border-gray-100'
          }`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {donor.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{donor.name}</h3>
                  <p className="text-gray-600">{donor.contact}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <User size={14} />
                      <span>{donor.bloodGroup}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <Calendar size={14} />
                      <span>{donor.donationDate.toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <Award size={14} />
                      <span>{donor.unitsContributed} unit(s)</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                {donor.verified ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle size={20} />
                    <span className="font-medium">Verified</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleVerifyDonation(donor.id)}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    Verify Donation
                  </button>
                )}
              </div>
            </div>
            
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Donation Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Campaign:</span>
                  <p className="font-medium">{donor.campaign}</p>
                </div>
                <div>
                  <span className="text-gray-600">Units Contributed:</span>
                  <p className="font-medium">{donor.unitsContributed}</p>
                </div>
                <div>
                  <span className="text-gray-600">Points to Award:</span>
                  <p className="font-medium text-yellow-600">{donor.unitsContributed * 250}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {donorsToVerify.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No donations to verify</h3>
          <p className="text-gray-600">
            All recent donations have been verified and processed.
          </p>
        </div>
      )}
    </div>
  );
};

export default HospitalVerificationPage;