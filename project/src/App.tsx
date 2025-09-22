import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import Layout from './components/common/Layout';
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import DonorDashboard from './components/donor/DonorDashboard';
import BloodCampsPage from './components/donor/BloodCampsPage';
import EmergencyRequestsPage from './components/donor/EmergencyRequestsPage';
import DonorGroupsPage from './components/donor/DonorGroupsPage';
import DonorProfilePage from './components/donor/DonorProfilePage';
import ThankYouWallPage from './components/donor/ThankYouWallPage';
import LeaderboardPage from './components/donor/LeaderboardPage';
import HospitalDashboard from './components/hospital/HospitalDashboard';
import HospitalDonorsPage from './components/hospital/HospitalDonorsPage';
import HospitalRequestsPage from './components/hospital/HospitalRequestsPage';
import HospitalVerificationPage from './components/hospital/HospitalVerificationPage';
import HospitalProfilePage from './components/hospital/HospitalProfilePage';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminDonorsPage from './components/admin/AdminDonorsPage';
import AdminHospitalsPage from './components/admin/AdminHospitalsPage';
import AdminMonitoringPage from './components/admin/AdminMonitoringPage';
import AdminContentPage from './components/admin/AdminContentPage';
import AdminAnalyticsPage from './components/admin/AdminAnalyticsPage';
import AdminProfilePage from './components/admin/AdminProfilePage';
import HospitalMapPage from './components/hospital/HospitalMapPage';
import DonorNotificationPage from './components/donor/DonorNotificationPage';
import AdminRequestsPage from './components/admin/AdminRequestsPage';

function App() {
  return (
    <UserProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={
            <Layout>
              <LoginPage />
            </Layout>
          } />
          <Route path="/register" element={
            <Layout>
              <RegisterPage />
            </Layout>
          } />

          {/* Donor Routes */}
          <Route path="/donor/dashboard" element={
            <Layout requireAuth allowedUserTypes={['donor']}>
              <DonorDashboard />
            </Layout>
          } />
          <Route path="/donor/camps" element={
            <Layout requireAuth allowedUserTypes={['donor']}>
              <BloodCampsPage />
            </Layout>
          } />
          <Route path="/donor/groups" element={
            <Layout requireAuth allowedUserTypes={['donor']}>
              <DonorGroupsPage />
            </Layout>
          } />
          <Route path="/donor/emergency" element={
            <Layout requireAuth allowedUserTypes={['donor']}>
              <EmergencyRequestsPage />
            </Layout>
          } />
          <Route path="/donor/profile" element={
            <Layout requireAuth allowedUserTypes={['donor']}>
              <DonorProfilePage />
            </Layout>
          } />
          <Route path="/donor/thank-you" element={
            <Layout requireAuth allowedUserTypes={['donor']}>
              <ThankYouWallPage />
            </Layout>
          } />
          <Route path="/donor/leaderboard" element={
            <Layout requireAuth allowedUserTypes={['donor']}>
              <LeaderboardPage />
            </Layout>
          } />
          <Route path="/donor/notifications" element={
            <Layout requireAuth allowedUserTypes={['donor']}>
              <DonorNotificationPage />
            </Layout>
          } />

          {/* Hospital Routes */}
          <Route path="/hospital/dashboard" element={
            <Layout requireAuth allowedUserTypes={['hospital']}>
              <HospitalDashboard />
            </Layout>
          } />
          <Route path="/hospital/donors" element={
            <Layout requireAuth allowedUserTypes={['hospital']}>
              <HospitalDonorsPage />
            </Layout>
          } />
          <Route path="/hospital/requests" element={
            <Layout requireAuth allowedUserTypes={['hospital']}>
              <HospitalRequestsPage />
            </Layout>
          } />
          <Route path="/hospital/map" element={
            <Layout requireAuth allowedUserTypes={['hospital']}>
              <HospitalMapPage />
            </Layout>
          } />
          <Route path="/hospital/verification" element={
            <Layout requireAuth allowedUserTypes={['hospital']}>
              <HospitalVerificationPage />
            </Layout>
          } />
          <Route path="/hospital/profile" element={
            <Layout requireAuth allowedUserTypes={['hospital']}>
              <HospitalProfilePage />
            </Layout>
          } />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <Layout requireAuth allowedUserTypes={['admin']}>
              <AdminDashboard />
            </Layout>
          } />
          <Route path="/admin/donors" element={
            <Layout requireAuth allowedUserTypes={['admin']}>
              <AdminDonorsPage />
            </Layout>
          } />
          <Route path="/admin/hospitals" element={
            <Layout requireAuth allowedUserTypes={['admin']}>
              <AdminHospitalsPage />
            </Layout>
          } />
          <Route path="/admin/monitoring" element={
            <Layout requireAuth allowedUserTypes={['admin']}>
              <AdminMonitoringPage />
            </Layout>
          } />
          <Route path="/admin/content" element={
            <Layout requireAuth allowedUserTypes={['admin']}>
              <AdminContentPage />
            </Layout>
          } />
          <Route path="/admin/analytics" element={
            <Layout requireAuth allowedUserTypes={['admin']}>
              <AdminAnalyticsPage />
            </Layout>
          } />
          <Route path="/admin/requests" element={
            <Layout requireAuth allowedUserTypes={['admin']}>
              <AdminRequestsPage />
            </Layout>
          } />
          <Route path="/admin/profile" element={
            <Layout requireAuth allowedUserTypes={['admin']}>
              <AdminProfilePage />
            </Layout>
          } />

          {/* Default Route */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </UserProvider>
  );
}

export default App;