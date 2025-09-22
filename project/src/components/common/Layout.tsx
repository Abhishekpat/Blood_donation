import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import DonorNavigation from './DonorNavigation';
import HospitalNavigation from './HospitalNavigation';
import AdminNavigation from './AdminNavigation';

interface LayoutProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  allowedUserTypes?: string[];
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  requireAuth = false, 
  allowedUserTypes = [] 
}) => {
  const { user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (requireAuth && !user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAuth && allowedUserTypes.length > 0 && user && !allowedUserTypes.includes(user.userType)) {
    // Redirect to appropriate dashboard based on user type
    switch (user.userType) {
      case 'donor':
        return <Navigate to="/donor/dashboard" replace />;
      case 'hospital':
        return <Navigate to="/hospital/dashboard" replace />;
      case 'admin':
        return <Navigate to="/admin/dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  // Show access denied only for authenticated users trying to access wrong user type pages
  if (requireAuth && allowedUserTypes.length > 0 && user && !allowedUserTypes.includes(user.userType)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const renderNavigation = () => {
    if (!user) return null;
    
    switch (user.userType) {
      case 'donor':
        return <DonorNavigation />;
      case 'hospital':
        return <HospitalNavigation />;
      case 'admin':
        return <AdminNavigation />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderNavigation()}
      <main className={user ? 'lg:ml-64' : ''}>
        {children}
      </main>
    </div>
  );
};

export default Layout;