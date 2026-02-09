import React, { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import AuthModal from "./AuthModal";

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const location = useLocation();

  // Scroll & Resize Handler
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) setIsOpen(false);
    };

    handleResize();
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const links = [
    { name: "Home", path: "/" },
    { name: "Know Our Services", path: "/services" },
    { name: "Your Journey", path: "/your-journey" },
    { name: "Design Your Trail", path: "/customize-path" },
    { name: "Explore Stories", path: "/stories" },
    { name: "Our Story", path: "/our-story" },
    { name: "Community Journeys", path: "/community-journeys" },
  ];

  // Check if user is admin
  const isAdmin = user && user.role === 'admin';

  const isCollapsed = isMobile || isScrolled;

  return (
    <>
      <header className="navbar" style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        zIndex: 1000,
        background: isScrolled ? 'rgba(0,0,0,0.85)' : 'rgba(0,0,0,0.4)',
        backdropFilter: 'blur(12px)',
        padding: isScrolled 
          ? (isMobile ? '0.6rem 1rem' : '0.8rem 2rem')
          : (isMobile ? '1rem 1rem' : '1.5rem 2rem'),
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        transition: 'all 0.4s ease'
      }}>
        {/* Logo */}
        <NavLink to="/" style={{ textDecoration: 'none', zIndex: 1001 }}>
          <h2 style={{ 
            color: 'white', 
            margin: 0, 
            fontSize: isMobile ? '1.5rem' : '2.2rem', 
            fontWeight: '400', 
            fontFamily: 'var(--font-display)' 
          }}>munnar.me</h2>
        </NavLink>

        {/* Navigation Container */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>

          {/* DESKTOP FULL NAV */}
          <AnimatePresence>
            {!isCollapsed && (
              <motion.nav
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}
              >
                {links.map((link) => (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    className="nav-link"
                    style={({ isActive }) => ({
                      color: isActive ? 'var(--accent-color, #4facfe)' : 'rgba(255,255,255,0.9)',
                      textDecoration: 'none',
                      fontSize: '0.95rem',
                      fontWeight: isActive ? 600 : 400,
                      whiteSpace: 'nowrap'
                    })}
                  >
                    {link.name}
                  </NavLink>
                ))}
              </motion.nav>
            )}
          </AnimatePresence>

          {/* AUTH BUTTON (Desktop & Visible when not collapsed, or adapted) */}
          {!isCollapsed && (
            user ? (
              <NavLink to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                <div style={{ width: '35px', height: '35px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--accent-color)' }}>
                  <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </NavLink>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                style={{
                  padding: '8px 20px',
                  borderRadius: '20px',
                  border: '1px solid var(--accent-color)',
                  background: 'transparent',
                  color: 'var(--accent-color)',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  transition: 'all 0.3s'
                }}
              >
                Login
              </button>
            )
          )}

          {/* THEME TOGGLE */}
          {!isMobile && (
            <button
              onClick={toggleTheme}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem'
              }}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          )}

          {/* HAMBURGER BUTTON */}
          <AnimatePresence>
            {isCollapsed && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setIsOpen(!isOpen)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'white',
                  fontSize: '1.8rem',
                  cursor: 'pointer',
                  zIndex: 1002,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1rem'
                }}
              >
                {user && (
                  <div style={{ width: '30px', height: '30px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--accent-color)' }}>
                    <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
                {isOpen ? '✕' : '☰'}
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* FULL SCREEN DRAWER */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                height: '100vh',
                background: 'rgba(0,0,0,0.95)',
                backdropFilter: 'blur(20px)',
                padding: '6rem 2rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2rem',
                zIndex: 999
              }}
            >
              {links.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="nav-link"
                  style={({ isActive }) => ({
                    color: isActive ? 'var(--accent-color, #4facfe)' : 'white',
                    textDecoration: 'none',
                    fontSize: '1.5rem',
                    textAlign: 'center',
                    fontWeight: isActive ? 600 : 400
                  })}
                >
                  {link.name}
                </NavLink>
              ))}

              {/* Mobile Auth */}
              {user ? (
                <NavLink to="/profile" onClick={() => setIsOpen(false)} style={{ color: 'var(--accent-color)', fontSize: '1.2rem', textDecoration: 'none' }}>
                  My Profile
                </NavLink>
              ) : (
                <button onClick={() => { setIsOpen(false); setAuthModalOpen(true); }} style={{ background: 'none', border: 'none', color: 'var(--accent-color)', fontSize: '1.2rem', cursor: 'pointer', fontWeight: 'bold' }}>
                  Login / Sign Up
                </button>
              )}

              {isMobile && (
                <button
                  onClick={toggleTheme}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '50px',
                    height: '50px',
                    cursor: 'pointer',
                    fontSize: '1.5rem',
                    marginTop: '1rem'
                  }}
                >
                  {theme === 'dark' ? '☀️' : '🌙'}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
};

export default Navbar;
