import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import GalleryPage from './pages/GalleryPage';
import CustomizePathPage from './pages/CustomizePathPage';
import SpotStoriesPage from './pages/SpotStoriesPage';
import OurStoryPage from './pages/OurStoryPage';
import AllStoriesPage from './pages/AllStoriesPage';
import ReviewsPage from './pages/ReviewsPage';
import CommunityJourneysPage from './pages/CommunityJourneysPage';
import Footer from './components/Footer';
import { AuthProvider } from './context/AuthContext';
import ProfilePage from './pages/ProfilePage';
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import Analytics from './admin/Analytics';
import ContentManagement from './admin/ContentManagement';
import ManageSpots from './admin/ManageSpots';
import EmailCampaigns from './admin/EmailCampaigns';
import ProtectedRoute from './components/ProtectedRoute'; // Ensure this is imported if not already
import MaintenanceMode from './components/MaintenanceMode';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider>
          <ToastProvider>
            <Router>
              <MaintenanceMode>
                <main className="app-container">
                  <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/your-journey" element={<GalleryPage />} />
              <Route path="/customize-path" element={<CustomizePathPage />} />
              <Route path="/stories" element={<SpotStoriesPage />} />
              <Route path="/all-stories" element={<AllStoriesPage />} />
              <Route path="/our-story" element={<OurStoryPage />} />
              <Route path="/community-journeys" element={<CommunityJourneysPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* Admin Routes - Only accessible by admin users */}
              <Route path="/admin" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Dashboard />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="content" element={<ContentManagement />} />
                    <Route path="spots" element={<ManageSpots />} />
                    <Route path="campaigns" element={<EmailCampaigns />} />
                  </Route>
            </Routes>
            <Footer />
                </main>
              </MaintenanceMode>
            </Router>
          </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
