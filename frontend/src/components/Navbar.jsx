import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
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
    { name: "Your Journey", path: "/gallery" },
    { name: "Design Your Trail", path: "/customize-path" },
    { name: "Explore Stories", path: "/stories" },
    { name: "Our Story", path: "/our-story" },
    { name: "Community Journeys", path: "/community-journeys" },
  ];

  // LOGIC:
  // If NOT Mobile:
  //   - Not Scrolled: Show Full Desktop Nav.
  //   - Scrolled: Show Desktop Hamburger.
  // If Mobile: Always Show Hamburger (Handled by isMobile check in render).

  // So "Collapsed" mode is active if (Mobile OR Scrolled).
  const isCollapsed = isMobile || isScrolled;

  return (
    <header className="navbar" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      zIndex: 1000,
      background: isScrolled ? 'rgba(0,0,0,0.85)' : 'rgba(0,0,0,0.4)',
      backdropFilter: 'blur(12px)',
      padding: isScrolled ? '0.8rem 2rem' : '1.5rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      transition: 'all 0.4s ease'
    }}>
      {/* Logo */}
      <NavLink to="/" style={{ textDecoration: 'none', zIndex: 1001 }}>
        <h2 style={{ color: 'white', margin: 0, fontSize: '2.2rem', fontWeight: '400', fontFamily: 'var(--font-display)' }}>munnar.me</h2>
      </NavLink>

      {/* Navigation Container */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>

        {/* DESKTOP FULL NAV: Visible ONLY if !isCollapsed (Not Mobile AND Not Scrolled) */}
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

        {/* THEME TOGGLE (Always Visible on Desktop, moves with layout) */}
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

        {/* HAMBURGER BUTTON: Visible if isCollapsed (Mobile OR Scrolled) */}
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
                justifyContent: 'center'
              }}
            >
              {isOpen ? '✕' : '☰'}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* FULL SCREEN DRAWER (For both Mobile & Desktop Scrolled) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: 'fixed', // Use fixed to cover screen if needed, or absolute top-100%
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
            {/* Theme Toggle inside Drawer for Mobile */}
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
  );
};

export default Navbar;
