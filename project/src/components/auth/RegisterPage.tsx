import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, EyeOff, Loader } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import GoogleMapsInput from '../common/GoogleMapsInput';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useUser();
  const [currentStep, setCurrentStep] = useState(1);
  const [userType, setUserType] = useState<'donor' | 'hospital'>('donor');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [donorData, setDonorData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    gender: '',
    bloodGroup: '',
    contact: '',
    address: '',
    lat: 0,
    lng: 0,
    diseases: '',
    userType: 'donor'
  });

  const [hospitalData, setHospitalData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    hospitalName: '',
    registrationNumber: '',
    hospitalType: '',
    contact: '',
    address: '',
    lat: 0,
    lng: 0,
    capacity: '',
    specializations: '',
    userType: 'hospital'
  });

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const genders = ['Male', 'Female', 'Other'];
  const hospitalTypes = ['Government', 'Private', 'NGO'];

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (userType === 'donor') {
      if (step === 1) {
        if (!donorData.name) newErrors.name = 'Name is required';
        if (!donorData.email) newErrors.email = 'Email is required';
        if (!donorData.password) newErrors.password = 'Password is required';
        if (donorData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (donorData.password !== donorData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }
      } else if (step === 2) {
        if (!donorData.bloodGroup) newErrors.bloodGroup = 'Blood group is required';
        if (donorData.age && (parseInt(donorData.age) < 18 || parseInt(donorData.age) > 65)) {
          newErrors.age = 'Age must be between 18 and 65';
        }
      } else if (step === 3) {
        if (!donorData.address) newErrors.address = 'Address is required';
        if (!donorData.lat || !donorData.lng) newErrors.address = 'Please select a valid address from the map';
      }
    } else {
      if (step === 1) {
        if (!hospitalData.name) newErrors.name = 'Contact person name is required';
        if (!hospitalData.email) newErrors.email = 'Email is required';
        if (!hospitalData.password) newErrors.password = 'Password is required';
        if (hospitalData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (hospitalData.password !== hospitalData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }
      } else if (step === 2) {
        if (!hospitalData.hospitalName) newErrors.hospitalName = 'Hospital name is required';
        if (!hospitalData.hospitalType) newErrors.hospitalType = 'Hospital type is required';
      } else if (step === 3) {
        if (!hospitalData.address) newErrors.address = 'Address is required';
        if (!hospitalData.lat || !hospitalData.lng) newErrors.address = 'Please select a valid address from the map';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleAddressChange = (address: string, lat: number, lng: number) => {
    if (userType === 'donor') {
      setDonorData({ ...donorData, address, lat, lng });
    } else {
      setHospitalData({ ...hospitalData, address, lat, lng });
    }
    // Clear address error when valid location is selected
    if (errors.address && address && lat && lng) {
      setErrors({ ...errors, address: '' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) return;

    const data = userType === 'donor' ? {
      ...donorData,
      age: donorData.age ? parseInt(donorData.age) : undefined
    } : {
      ...hospitalData,
      capacity: hospitalData.capacity ? parseInt(hospitalData.capacity) : undefined,
      specializations: hospitalData.specializations.split(',').map(s => s.trim()).filter(s => s)
    };

    const success = await register(data);
    
    if (success) {
      // Redirect based on user type
      if (userType === 'donor') {
        navigate('/donor/dashboard');
      } else {
        navigate('/hospital/dashboard');
      }
    } else {
      setErrors({ general: 'Registration failed. Please try again.' });
    }
  };

  const renderDonorStep1 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
        <input
          type="text"
          value={donorData.name}
          onChange={(e) => setDonorData({ ...donorData, name: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          placeholder="Enter your full name"
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
        <input
          type="email"
          value={donorData.email}
          onChange={(e) => setDonorData({ ...donorData, email: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          placeholder="Enter your email"
        />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={donorData.password}
            onChange={(e) => setDonorData({ ...donorData, password: e.target.value })}
            className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            placeholder="Create a password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
        <input
          type="password"
          value={donorData.confirmPassword}
          onChange={(e) => setDonorData({ ...donorData, confirmPassword: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          placeholder="Confirm your password"
        />
        {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
      </div>
    </div>
  );

  const renderDonorStep2 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Blood Group *</label>
        <select
          value={donorData.bloodGroup}
          onChange={(e) => setDonorData({ ...donorData, bloodGroup: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
        >
          <option value="">Select Blood Group</option>
          {bloodGroups.map(group => (
            <option key={group} value={group}>{group}</option>
          ))}
        </select>
        {errors.bloodGroup && <p className="mt-1 text-sm text-red-600">{errors.bloodGroup}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Age (Optional)</label>
          <input
            type="number"
            value={donorData.age}
            onChange={(e) => setDonorData({ ...donorData, age: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            placeholder="Enter your age"
            min="18"
            max="65"
          />
          {errors.age && <p className="mt-1 text-sm text-red-600">{errors.age}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Gender (Optional)</label>
          <select
            value={donorData.gender}
            onChange={(e) => setDonorData({ ...donorData, gender: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">Select Gender</option>
            {genders.map(gender => (
              <option key={gender} value={gender}>{gender}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number (Optional)</label>
        <input
          type="tel"
          value={donorData.contact}
          onChange={(e) => setDonorData({ ...donorData, contact: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          placeholder="+91 98765 43210"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Medical Conditions (Optional)</label>
        <input
          type="text"
          value={donorData.diseases}
          onChange={(e) => setDonorData({ ...donorData, diseases: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          placeholder="Any medical conditions or diseases"
        />
      </div>
    </div>
  );

  const renderDonorStep3 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
        <GoogleMapsInput
          value={donorData.address}
          onChange={handleAddressChange}
          placeholder="Search for your address..."
          error={errors.address}
        />
      </div>
    </div>
  );

  const renderHospitalStep1 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person Name</label>
        <input
          type="text"
          value={hospitalData.name}
          onChange={(e) => setHospitalData({ ...hospitalData, name: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter contact person name"
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
        <input
          type="email"
          value={hospitalData.email}
          onChange={(e) => setHospitalData({ ...hospitalData, email: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter hospital email"
        />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={hospitalData.password}
            onChange={(e) => setHospitalData({ ...hospitalData, password: e.target.value })}
            className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Create a password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
        <input
          type="password"
          value={hospitalData.confirmPassword}
          onChange={(e) => setHospitalData({ ...hospitalData, confirmPassword: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Confirm your password"
        />
        {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
      </div>
    </div>
  );

  const renderHospitalStep2 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Hospital Name</label>
        <input
          type="text"
          value={hospitalData.hospitalName}
          onChange={(e) => setHospitalData({ ...hospitalData, hospitalName: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter hospital name"
        />
        {errors.hospitalName && <p className="mt-1 text-sm text-red-600">{errors.hospitalName}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Hospital Type</label>
          <select
            value={hospitalData.hospitalType}
            onChange={(e) => setHospitalData({ ...hospitalData, hospitalType: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select Type</option>
            {hospitalTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          {errors.hospitalType && <p className="mt-1 text-sm text-red-600">{errors.hospitalType}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Registration Number (Optional)</label>
          <input
            type="text"
            value={hospitalData.registrationNumber}
            onChange={(e) => setHospitalData({ ...hospitalData, registrationNumber: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Hospital registration number"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number (Optional)</label>
        <input
          type="tel"
          value={hospitalData.contact}
          onChange={(e) => setHospitalData({ ...hospitalData, contact: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="+91 98765 43210"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Capacity (Optional)</label>
          <input
            type="number"
            value={hospitalData.capacity}
            onChange={(e) => setHospitalData({ ...hospitalData, capacity: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Number of beds"
            min="1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Specializations (Optional)</label>
          <input
            type="text"
            value={hospitalData.specializations}
            onChange={(e) => setHospitalData({ ...hospitalData, specializations: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Cardiology, Neurology, etc."
          />
        </div>
      </div>
    </div>
  );

  const renderHospitalStep3 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Hospital Address *</label>
        <GoogleMapsInput
          value={hospitalData.address}
          onChange={handleAddressChange}
          placeholder="Search for hospital address..."
          error={errors.address}
        />
      </div>
    </div>
  );

  const totalSteps = 3;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-red-100 p-3 rounded-full">
              <Heart className="text-red-600" size={32} />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Join BloodLink</h1>
          <p className="text-gray-600">Create an account to start saving lives</p>
        </div>

        {/* User Type Selection */}
        {currentStep === 1 && (
          <div className="mb-6">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setUserType('donor')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  userType === 'donor' 
                    ? 'bg-white text-red-600 shadow-sm' 
                    : 'text-gray-600'
                }`}
              >
                Donor/Patient
              </button>
              <button
                type="button"
                onClick={() => setUserType('hospital')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  userType === 'hospital' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600'
                }`}
              >
                Hospital
              </button>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600">Step {currentStep} of {totalSteps}</span>
            <span className="text-sm text-gray-600">{Math.round((currentStep / totalSteps) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                userType === 'donor' 
                  ? 'bg-gradient-to-r from-red-600 to-pink-600' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600'
              }`}
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Registration Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit}>
            {userType === 'donor' && currentStep === 1 && renderDonorStep1()}
            {userType === 'donor' && currentStep === 2 && renderDonorStep2()}
            {userType === 'donor' && currentStep === 3 && renderDonorStep3()}
            
            {userType === 'hospital' && currentStep === 1 && renderHospitalStep1()}
            {userType === 'hospital' && currentStep === 2 && renderHospitalStep2()}
            {userType === 'hospital' && currentStep === 3 && renderHospitalStep3()}

            {/* General Error */}
            {errors.general && (
              <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
              )}
              
              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className={`ml-auto px-6 py-3 rounded-lg text-white font-semibold transition-all duration-200 ${
                    userType === 'donor'
                      ? 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                  }`}
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`ml-auto px-6 py-3 rounded-lg text-white font-semibold transition-all duration-200 disabled:opacity-50 flex items-center ${
                    userType === 'donor'
                      ? 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                  }`}
                >
                  {isLoading ? (
                    <>
                      <Loader className="animate-spin mr-2" size={20} />
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              )}
            </div>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link 
                to="/login" 
                className={`font-semibold transition-colors ${
                  userType === 'donor'
                    ? 'text-red-600 hover:text-red-700'
                    : 'text-blue-600 hover:text-blue-700'
                }`}
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;