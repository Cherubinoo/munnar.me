import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Tooltip } from 'react-leaflet';
import { useNavigate, useLocation } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Import API endpoints
import { API_ENDPOINTS } from '../config/api';
import { getSpotImageUrl } from '../utils/imageUtils';
// Entry points will be fetched from database

// Fix for default Leaflet markers in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom larger icon
const customIcon = L.icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [38, 62],      // Increased size (approx 1.5x)
    iconAnchor: [19, 62],    // Point of the icon which will correspond to marker's location
    popupAnchor: [1, -50],   // Point from which the popup should open relative to the iconAnchor
    shadowSize: [62, 62]     // Size of the shadow
});

import { useAuth } from '../context/AuthContext';
import TyreAnimation from '../components/TyreAnimation';
import AuthModal from '../components/AuthModal';

const CustomizePath = () => {
    const [tripName, setTripName] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [entryPoint, setEntryPoint] = useState('');
    const [entryPoints, setEntryPoints] = useState([]);
    const [myPath, setMyPath] = useState([]);
    const [viewMode, setViewMode] = useState('list');
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
    
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 1024);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Spots from database
    const [allSpots, setAllSpots] = useState([]);
    const [loadingSpots, setLoadingSpots] = useState(true);
    const [pageContent, setPageContent] = useState({
        title: 'Design Your Trail',
        description: 'Craft a journey that resonates with your spirit. Select your dates, entry point, and the wonders you wish to witness.'
    });

    const navigate = useNavigate();
    const location = useLocation();
    const isStandalone = location.pathname === '/customize-path';
    const { user, createJourney, updateJourney } = useAuth();

    // Check for Edit Mode
    useEffect(() => {
        if (location.state?.journeyId && location.state?.journeyData) {
            const { journeyData } = location.state;
            setTripName(journeyData.name || '');
            setStartDate(journeyData.start_date || '');
            setEndDate(journeyData.end_date || '');
            // entryPoint not strictly in journey model yet, ignoring for now or could infer

            // Map spots - ensuring they match the structure required by UI
            if (journeyData.spots) {
                // formatted spots already likely passed, or raw spots
                const mappedSpots = journeyData.spots.map(s => ({
                    ...s,
                    // If coming from backend, ensure these fields exist for UI
                    image: s.image || '/frames/1.png',
                    timing: s.ideal_time || s.timing || 'Morning'
                }));
                setMyPath(mappedSpots);
            }
        }
    }, [location.state]);

    const handleConfirmJourney = async () => {
        if (!user) {
            setAuthModalOpen(true);
            return;
        }

        const finalName = tripName.trim() || `Custom Trip ${new Date().toLocaleDateString()}`;
        const journeyPayload = {
            name: finalName,
            spots: myPath,
            startDate,
            endDate
        };

        try {
            if (location.state?.journeyId) {
                // Update existing
                console.log("Updating Journey:", location.state.journeyId, journeyPayload);
                try {
                    await updateJourney(location.state.journeyId, journeyPayload);
                } catch (updateError) {
                    // Check for 404 (Stale ID) or "Not found"
                    const errMsg = updateError.message || "";
                    if (errMsg.includes("Not found") || errMsg.includes("no matches") || errMsg.includes("404")) {
                        console.warn("Journey ID not found (stale), creating new instead.");
                        await createJourney(journeyPayload);
                    } else {
                        throw updateError;
                    }
                }
            } else {
                // Create new
                console.log("Creating Journey:", journeyPayload);
                await createJourney(journeyPayload);
            }

            // Show Success Animation
            setShowSuccess(true);

            // Wait for animation then navigate
            setTimeout(() => {
                navigate('/your-journey');
            }, 3500); // 3.5s delay to let animation play

        } catch (error) {
            console.error("Failed to save journey", error);
            if (error.message === "Invalid Session" || error.message.includes("Session")) {
                alert("Your session has expired. Please log in again to save your trip.");
                // User is likely already logged out by AuthContext reload or needs manual logout
                // Since we don't have direct logout here easily without destructuring, 
                // we rely on the alert and page reload or user action.
                // Ideally, call logout() from useAuth if available.
                window.location.reload();
            } else {
                alert(`Failed to save journey: ${error.message}`);
            }
        }
    };

    // Fetch spots from database
    useEffect(() => {
        const fetchSpots = async () => {
            try {
                const response = await fetch(API_ENDPOINTS.SPOTS);
                if (response.ok) {
                    const data = await response.json();
                    // Handle paginated response from Django REST Framework
                    const spots = data.results || data;
                    // Map database fields to expected format
                    const formattedSpots = spots.map(spot => ({
                        id: spot.id,
                        name: spot.name,
                        description: spot.description || '',
                        image: getSpotImageUrl(spot),
                        lat: spot.latitude || 10.0889,
                        lng: spot.longitude || 77.0595,
                        timing: spot.ideal_time || 'Morning',
                        category: spot.category || 'Other'
                    }));
                    setAllSpots(formattedSpots);
                }
            } catch (error) {
                console.error('Failed to fetch spots:', error);
            } finally {
                setLoadingSpots(false);
            }
        };
        
        const fetchEntryPoints = async () => {
            try {
                const response = await fetch(`${API_ENDPOINTS.SPOTS}entry-points/`);
                if (response.ok) {
                    const data = await response.json();
                    setEntryPoints(data.entry_points || []);
                } else {
                    // Fallback to default if API fails
                    setEntryPoints(['Kochi', 'Coimbatore', 'Madurai', 'Theni']);
                }
            } catch (error) {
                console.error('Failed to fetch entry points:', error);
                // Fallback to default if API fails
                setEntryPoints(['Kochi', 'Coimbatore', 'Madurai', 'Theni']);
            }
        };
        
        fetchSpots();
        fetchEntryPoints();

        // Fetch page content
        const fetchContent = async () => {
            try {
                const response = await fetch(API_ENDPOINTS.CONTENT_DESIGN_TRAIL);
                if (response.ok) {
                    const data = await response.json();
                    setPageContent(prev => ({
                        ...prev,
                        title: data.title || prev.title,
                        description: data.description || prev.description
                    }));
                }
            } catch (error) {
                console.error('Failed to fetch page content');
            }
        };
        fetchContent();
    }, []);

    const handleStartPlanning = () => {
        if (!user) {
            setAuthModalOpen(true);
        } else {
            navigate('/customize-path');
        }
    };

    const toggleSpot = (spot) => {
        if (myPath.find(s => s.id === spot.id)) {
            setMyPath(myPath.filter(s => s.id !== spot.id));
        } else {
            setMyPath([...myPath, spot]);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    // --- HOME PAGE PREVIEW MODE ---
    if (!isStandalone) {
        return (
            <section style={{ padding: '6rem 1rem 4rem', background: 'var(--bg-primary)' }}>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <h2 style={{ textAlign: 'center', fontSize: '3.5rem', marginBottom: '1rem', fontWeight: 'bold' }}>{pageContent.title}</h2>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '3rem', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
                        {pageContent.description}
                    </p>
                </motion.div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    style={{ maxWidth: '1400px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}
                >
                    {loadingSpots ? (
                        Array.from({ length: 4 }).map((_, i) => (
                            <motion.div key={i} variants={itemVariants} style={{ height: '350px', borderRadius: '24px', background: 'rgba(255,255,255,0.05)' }} />
                        ))
                    ) : allSpots.length === 0 ? (
                        <div style={{ gridColumn: 'span 4', textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                            <p style={{ fontSize: '1.2rem' }}>No spots available yet. Check back soon!</p>
                        </div>
                    ) : (
                        <>
                            {allSpots.slice(0, 3).map(spot => (
                                <motion.div
                                    key={spot.id}
                                    variants={itemVariants}
                                    onClick={handleStartPlanning}
                                    whileHover={{ y: -10, transition: { duration: 0.3 } }}
                                    style={{ position: 'relative', height: '350px', borderRadius: '24px', overflow: 'hidden', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}
                                >
                                    <motion.img
                                        src={spot.image}
                                        alt={spot.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        whileHover={{ scale: 1.1 }}
                                        transition={{ duration: 0.5 }}
                                    />
                                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
                                    <div style={{ position: 'absolute', bottom: 0, left: 0, padding: '1.5rem' }}>
                                        <h4 style={{ margin: 0, fontSize: '1.2rem', color: 'white', fontWeight: '600' }}>{spot.name}</h4>
                                        <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>{(spot.description || '').substring(0, 50)}...</p>
                                    </div>
                                </motion.div>
                            ))}

                            {/* View All / Start Building Card */}
                            <motion.div
                                variants={itemVariants}
                                onClick={handleStartPlanning}
                                whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                                style={{
                                    position: 'relative',
                                    height: '350px',
                                    borderRadius: '24px',
                                    background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid var(--glass-border)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    overflow: 'hidden'
                                }}>
                                <div style={{ display: 'flex', position: 'absolute', opacity: 0.3 }}>
                                    {allSpots[3] && <img src={allSpots[3].image} alt="" style={{ width: '80px', height: '120px', transform: 'rotate(-15deg)', borderRadius: '12px', margin: '-10px', objectFit: 'cover' }} />}
                                    {allSpots[4] && <img src={allSpots[4].image} alt="" style={{ width: '80px', height: '120px', transform: 'rotate(5deg)', borderRadius: '12px', margin: '-10px', objectFit: 'cover' }} />}
                                </div>
                                <div style={{ zIndex: 1, textAlign: 'center' }}>
                                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>Start Planning</span>
                                    <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Curate Your Experience →</span>
                                </div>
                            </motion.div>
                        </>
                    )}
                </motion.div>
                <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
            </section>
        );
    }

    return (
        <section style={{ background: 'var(--bg-primary)', overflow: 'hidden' }}>

            {/* SECTION 1: CUSTOMIZE PATH */}
            <div style={{ padding: 'clamp(3rem, 8vw, 6rem) clamp(1rem, 4vw, 2rem)', minHeight: '100vh', position: 'relative' }}>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <h2 style={{ textAlign: 'center', fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginBottom: '1rem', fontWeight: 'bold' }}>{pageContent.title}</h2>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '4rem', fontSize: 'clamp(1rem, 2vw, 1.2rem)', maxWidth: '600px', margin: '0 auto 4rem', padding: '0 1rem' }}>
                        {pageContent.description}
                    </p>
                </motion.div>

                <div style={{ 
                    maxWidth: '1400px', 
                    margin: '0 auto', 
                    gap: 'clamp(1.5rem, 4vw, 3rem)', 
                    alignItems: 'start' 
                }} className="responsive-grid-customize">

                    {/* Left Column: Controls */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* 1. Trip Logistics */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2, duration: 0.5 }}
                            className="glass-panel"
                            style={{ padding: '2.5rem', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.05)' }}
                        >
                            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <span style={{ background: 'var(--accent-color)', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: 'black', fontWeight: 'bold' }}>1</span>
                                Trip Logistics
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
                                <div style={{ gridColumn: '1 / -1' }}>
                                    <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Trip Name</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        value={tripName}
                                        onChange={(e) => setTripName(e.target.value)}
                                        placeholder="e.g. My Munnar Adventure"
                                        style={{
                                            width: '100%',
                                            padding: '14px',
                                            borderRadius: '12px',
                                            border: '1px solid var(--glass-border)',
                                            background: 'var(--bg-secondary)',
                                            color: 'var(--text-primary)',
                                            fontSize: '1rem',
                                            outline: 'none',
                                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                                        }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Start Date</label>
                                    <input type="date" className="input-field" value={startDate} min={new Date().toISOString().split('T')[0]} onChange={(e) => setStartDate(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '14px',
                                            borderRadius: '12px',
                                            border: '1px solid var(--glass-border)',
                                            background: 'var(--bg-secondary)',
                                            color: 'var(--text-primary)',
                                            fontSize: '1rem',
                                            outline: 'none',
                                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                                        }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>End Date</label>
                                    <input type="date" className="input-field" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '14px',
                                            borderRadius: '12px',
                                            border: '1px solid var(--glass-border)',
                                            background: 'var(--bg-secondary)',
                                            color: 'var(--text-primary)',
                                            fontSize: '1rem',
                                            outline: 'none',
                                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                                        }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Entry Point</label>
                                    <select value={entryPoint} onChange={(e) => setEntryPoint(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '14px',
                                            borderRadius: '12px',
                                            border: '1px solid var(--glass-border)',
                                            background: 'var(--bg-secondary)',
                                            color: 'var(--text-primary)',
                                            fontSize: '1rem',
                                            outline: 'none',
                                            cursor: 'pointer',
                                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                                        }}>
                                        <option value="" style={{ color: 'var(--text-primary)', background: 'var(--bg-secondary)' }}>Select City</option>
                                        {entryPoints.map(pt => <option key={pt} value={pt} style={{ color: 'var(--text-primary)', background: 'var(--bg-secondary)' }}>{pt}</option>)}
                                    </select>
                                </div>
                            </div>
                        </motion.div>

                        {/* 2. Curate Experiences */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4, duration: 0.5 }}
                            className="glass-panel"
                            style={{ padding: '2.5rem', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.05)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '15px', margin: '0 0 10px 0' }}>
                                        <span style={{ background: 'var(--accent-color)', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: 'black', fontWeight: 'bold' }}>2</span>
                                        Curate Experiences
                                    </h3>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '400px' }}>
                                        Pick your favorite spots from the list or switch to the <b>Map View</b> to see their locations.
                                    </p>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}
                                    style={{
                                        padding: '10px 24px',
                                        fontSize: '1.1rem',
                                        cursor: 'pointer',
                                        borderRadius: '30px',
                                        background: viewMode === 'map' ? 'var(--accent-color)' : 'var(--bg-secondary)',
                                        color: viewMode === 'map' ? 'white' : 'var(--text-primary)',
                                        border: viewMode === 'map' ? 'none' : '1px solid var(--glass-border)',
                                        transition: 'all 0.3s',
                                        whiteSpace: 'nowrap',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        fontWeight: '600',
                                        boxShadow: viewMode === 'map' ? '0 4px 12px var(--accent-glow)' : 'none'
                                    }}>
                                    <span style={{ fontSize: '1.4rem' }}>{viewMode === 'list' ? '🗺️' : '📋'}</span>
                                    {viewMode === 'list' ? 'Open Map' : 'List View'}
                                </motion.button>
                            </div>

                            <AnimatePresence mode='wait'>
                                {viewMode === 'list' ? (
                                    <motion.div
                                        key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1.5rem' }}
                                    >
                                        {allSpots.map(spot => {
                                            const isSelected = myPath.find(s => s.id === spot.id);
                                            return (
                                                <motion.button
                                                    key={spot.id}
                                                    whileHover={{ scale: 1.05, y: -5 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => toggleSpot(spot)}
                                                    style={{
                                                        position: 'relative', height: '200px', borderRadius: '24px',
                                                        border: isSelected ? '3px solid var(--accent-color)' : '1px solid rgba(255,255,255,0.1)',
                                                        overflow: 'hidden', cursor: 'pointer', padding: 0,
                                                        boxShadow: isSelected ? '0 0 15px var(--accent-glow)' : 'none'
                                                    }}
                                                >
                                                    <img src={spot.image} alt={spot.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, padding: '1.2rem', textAlign: 'left', width: '100%' }}>
                                                        <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'white', fontWeight: '600' }}>{spot.name}</h4>
                                                        <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)' }}>{spot.description}</p>
                                                    </div>
                                                    <AnimatePresence>
                                                        {isSelected && (
                                                            <motion.div
                                                                initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                                                                style={{ position: 'absolute', top: '15px', right: '15px', background: 'var(--accent-color)', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'black', fontWeight: 'bold' }}
                                                            >
                                                                ✓
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </motion.button>
                                            );
                                        })}
                                    </motion.div>
                                ) : (
                                    <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ height: '500px', borderRadius: '24px', overflow: 'hidden' }}>
                                        <MapContainer center={[10.0889, 77.0595]} zoom={12} style={{ height: '100%', width: '100%' }}>
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                                            {allSpots.map((spot) => (
                                                <Marker
                                                    key={spot.id}
                                                    position={[spot.lat, spot.lng]}
                                                    icon={customIcon}
                                                    eventHandlers={{ click: () => toggleSpot(spot) }}
                                                    opacity={myPath.find(s => s.id === spot.id) ? 1.0 : 0.8}
                                                >
                                                    <Tooltip direction="top" offset={[0, -40]} opacity={1}>
                                                        <div style={{ textAlign: 'center', minWidth: '120px' }}>
                                                            <img src={spot.image} alt={spot.name} style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px' }} />
                                                            <h3 style={{ margin: '0', fontSize: '0.9rem' }}>{spot.name}</h3>
                                                            {myPath.find(s => s.id === spot.id) && <span style={{ fontSize: '0.8rem', color: 'green', fontWeight: 'bold' }}>Added ✓</span>}
                                                        </div>
                                                    </Tooltip>
                                                </Marker>
                                            ))}
                                        </MapContainer>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </div >

                    {/* Right Column: Sticky Itinerary */}
                    < motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                        style={{ position: 'sticky', top: '100px' }}
                    >
                        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.1)', minHeight: '600px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ textAlign: 'center', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <h4 style={{ fontSize: '1.2rem', margin: 0, letterSpacing: '2px', textTransform: 'uppercase' }}>Your Itinerary</h4>
                                {(startDate || endDate) && (
                                    <div style={{ margin: '0.8rem 0 0.2rem', color: 'white', fontWeight: 'bold' }}>
                                        {startDate || '...'} <span style={{ color: 'var(--accent-color)', margin: '0 8px' }}>➔</span> {endDate || '...'}
                                    </div>
                                )}
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{myPath.length} spots selected</p>
                            </div>

                            {myPath.length === 0 ? (
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}>
                                    <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</span>
                                    <p>Your journey begins with a choice...</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <AnimatePresence mode='popLayout'>
                                        {myPath.map((spot, index) => (
                                            <motion.div
                                                key={spot.id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                                                style={{ display: 'flex', gap: '1rem', position: 'relative', paddingBottom: '2rem' }}
                                            >
                                                {index !== myPath.length - 1 && <div style={{ position: 'absolute', left: '19px', top: '35px', bottom: '0', width: '2px', background: 'rgba(255,255,255,0.1)' }} />}
                                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-secondary)', border: '2px solid var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', flexShrink: 0, zIndex: 1 }}>{index + 9}h</div>
                                                <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                    <img src={spot.image} alt="" style={{ width: '60px', height: '60px', borderRadius: '12px', objectFit: 'cover' }} />
                                                    <div>
                                                        <h5 style={{ margin: 0, fontSize: '1rem', fontWeight: 'bold' }}>{spot.name}</h5>
                                                        <small style={{ color: 'var(--text-secondary)' }}>Suggested: {spot.timing}</small>
                                                    </div>
                                                </div>
                                                <motion.button
                                                    whileHover={{ scale: 1.1, color: '#ef4444' }}
                                                    onClick={() => toggleSpot(spot)}
                                                    style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', padding: '0 5px' }}
                                                >
                                                    ×
                                                </motion.button>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}

                            {myPath.length > 0 && (
                                <motion.button
                                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleConfirmJourney}
                                    className="btn-primary"
                                    style={{ marginTop: 'auto', width: '100%', padding: '16px', fontSize: '1.1rem', borderRadius: '15px', cursor: 'pointer', border: 'none' }}
                                >
                                    Confirm My Journey
                                </motion.button>
                            )}
                        </div>
                    </motion.div >
                </div >
            </div >

            {/* SEPARATE COMPONENTS */}
            {/* Sections removed (moved to separate routes) */}
            <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

            {showSuccess && <TyreAnimation />}

        </section >
    );
};

export default CustomizePath;
