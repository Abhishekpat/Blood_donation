import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Home, 
  MapPin,
  Users, 
  AlertTriangle, 
  User, 
  CheckCircle,
  Building2,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useUser } from '../../context/UserContext';

const HospitalNavigation: React.FC = () => {
  const { user, logout } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/hospital/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/hospital/map', icon: MapPin, label: 'Emergency Map' },
    { path: '/hospital/donors', icon: Users, label: 'Nearby Donors' },
    { path: '/hospital/requests', icon: AlertTriangle, label: 'Blood Requests' },
    { path: '/hospital/verification', icon: CheckCircle, label: 'Verify Donations' },
    { path: '/hospital/profile', icon: User, label: 'Hospital Profile' }
  ];

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="bg-white p-2 rounded-lg shadow-lg"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Navigation Sidebar */}
      <nav className={`
        fixed top-0 left-0 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-40
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full overflow-scroll'}
        lg:translate-x-0
      `}>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <Building2 className="text-blue-600" size={24} />
            </div>
            <div>
              <h2 className="font-bold text-xl text-gray-900">BloodLink</h2>
              <p className="text-sm text-gray-500">Hospital Portal</p>
            </div>
          </div>
        </div>

        {/* Hospital Info */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
              {(user as any)?.hospitalName?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">{(user as any)?.hospitalName}</p>
              <p className="text-sm text-gray-500">{(user as any)?.hospitalType}</p>
              <div className="flex items-center space-x-2 mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-500">Verified</span>
              </div>
            </div>
          </div>
          
          {/* Hospital Stats */}
          <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs text-gray-600">Capacity</p>
                <p className="font-bold text-blue-600">{(user as any)?.capacity}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Specializations</p>
                <p className="font-bold text-blue-600">{(user as any)?.specializations?.length || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-6">
          <ul className="space-y-2 px-4">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`
                      flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                      ${isActive 
                        ? 'bg-blue-50 text-blue-600 shadow-sm' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Logout Button */}
        <div className="p-6 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors duration-200"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </nav>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
};

export default HospitalNavigation;