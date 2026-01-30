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

function App() {
  return (
    <ThemeProvider>
      <Router>
        <main className="app-container">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/customize-path" element={<CustomizePathPage />} />
            <Route path="/stories" element={<SpotStoriesPage />} />
            <Route path="/all-stories" element={<AllStoriesPage />} />
            <Route path="/our-story" element={<OurStoryPage />} />
            <Route path="/community-journeys" element={<CommunityJourneysPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
          </Routes>
          <Footer />
        </main>
      </Router>
    </ThemeProvider>
  );
}

export default App;
