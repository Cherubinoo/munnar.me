import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Tooltip } from 'react-leaflet';
import { useNavigate, useLocation } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Imports removed
import { ALL_SPOTS, ENTRY_POINTS } from '../data/spots';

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

const CustomizePath = () => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [entryPoint, setEntryPoint] = useState('');
    const [myPath, setMyPath] = useState([]);
    const [viewMode, setViewMode] = useState('list');

    const navigate = useNavigate();
    const location = useLocation();
    const isStandalone = location.pathname === '/customize-path';

    const toggleSpot = (spot) => {
        if (myPath.find(s => s.id === spot.id)) {
            setMyPath(myPath.filter(s => s.id !== spot.id));
        } else {
            setMyPath([...myPath, spot]);
        }
    };

    // --- HOME PAGE PREVIEW MODE ---
    if (!isStandalone) {
        return (
            <section style={{ padding: '6rem 1rem 4rem', background: 'var(--bg-primary)' }}>
                <h2 style={{ textAlign: 'center', fontSize: '3.5rem', marginBottom: '1rem', fontWeight: 'bold' }}>Design Your Trail</h2>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '3rem', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
                    Craft a journey that resonates with your spirit. Select your dates, entry point, and the wonders you wish to witness.
                </p>

                <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}>
                    {ALL_SPOTS.slice(0, 3).map(spot => (
                        <div
                            key={spot.id}
                            onClick={() => navigate('/customize-path')}
                            style={{ position: 'relative', height: '350px', borderRadius: '24px', overflow: 'hidden', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)' }}
                        >
                            <img src={spot.image} alt={spot.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} className="hover-scale" />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, padding: '1.5rem' }}>
                                <h4 style={{ margin: 0, fontSize: '1.2rem', color: 'white', fontWeight: '600' }}>{spot.name}</h4>
                                <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>{spot.description.substring(0, 50)}...</p>
                            </div>
                        </div>
                    ))}

                    {/* View All / Start Building Card */}
                    <div
                        onClick={() => navigate('/customize-path')}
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
                        }} className="group">
                        <div style={{ display: 'flex', position: 'absolute', opacity: 0.3 }}>
                            <img src={ALL_SPOTS[3].image} style={{ width: '80px', height: '120px', transform: 'rotate(-15deg)', borderRadius: '12px', margin: '-10px', objectFit: 'cover' }} />
                            <img src={ALL_SPOTS[4].image} style={{ width: '80px', height: '120px', transform: 'rotate(5deg)', borderRadius: '12px', margin: '-10px', objectFit: 'cover' }} />
                        </div>
                        <div style={{ zIndex: 1, textAlign: 'center' }}>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>Start Planning</span>
                            <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Curate Your Experience →</span>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section style={{ background: 'var(--bg-primary)', overflow: 'hidden' }}>

            {/* SECTION 1: CUSTOMIZE PATH */}
            <div style={{ padding: '6rem 1rem 4rem', minHeight: '100vh', position: 'relative' }}>
                <h2 style={{ textAlign: 'center', fontSize: '3.5rem', marginBottom: '1rem', fontWeight: 'bold' }}>Design Your Trail</h2>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '4rem', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 4rem' }}>
                    Craft a journey that resonates with your spirit. Select your dates, entry point, and the wonders you wish to witness.
                </p>

                <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '3rem', alignItems: 'start' }}>

                    {/* Left Column: Controls */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* 1. Trip Logistics */}
                        <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <span style={{ background: 'var(--accent-color)', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: 'black', fontWeight: 'bold' }}>1</span>
                                Trip Logistics
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Start Date</label>
                                    <input type="date" className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)}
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
                                    <input type="date" className="input-field" value={endDate} onChange={(e) => setEndDate(e.target.value)}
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
                                        {ENTRY_POINTS.map(pt => <option key={pt} value={pt} style={{ color: 'var(--text-primary)', background: 'var(--bg-secondary)' }}>{pt}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* 2. Curate Experiences */}
                        <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.05)' }}>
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
                                <button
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
                                </button>
                            </div>

                            <AnimatePresence mode='wait'>
                                {viewMode === 'list' ? (
                                    <motion.div
                                        key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1.5rem' }}
                                    >
                                        {ALL_SPOTS.map(spot => {
                                            const isSelected = myPath.find(s => s.id === spot.id);
                                            return (
                                                <motion.button
                                                    key={spot.id}
                                                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
                                                    onClick={() => toggleSpot(spot)}
                                                    style={{
                                                        position: 'relative', height: '200px', borderRadius: '24px', border: isSelected ? '3px solid var(--accent-color)' : '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', cursor: 'pointer', padding: 0
                                                    }}
                                                >
                                                    <img src={spot.image} alt={spot.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, padding: '1.2rem', textAlign: 'left', width: '100%' }}>
                                                        <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'white', fontWeight: '600' }}>{spot.name}</h4>
                                                        <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)' }}>{spot.description}</p>
                                                    </div>
                                                    {isSelected && <div style={{ position: 'absolute', top: '15px', right: '15px', background: 'var(--accent-color)', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'black', fontWeight: 'bold' }}>✓</div>}
                                                </motion.button>
                                            );
                                        })}
                                        {/* View All Card Removed */}
                                    </motion.div>
                                ) : (
                                    <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ height: '500px', borderRadius: '24px', overflow: 'hidden' }}>
                                        <MapContainer center={[10.0889, 77.0595]} zoom={12} style={{ height: '100%', width: '100%' }}>
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                                            {ALL_SPOTS.map((spot) => (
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
                        </div>
                    </div>

                    {/* Right Column: Sticky Itinerary */}
                    <div style={{ position: 'sticky', top: '40px' }}>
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
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}

                            {myPath.length > 0 && (
                                <motion.button
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    className="btn-primary"
                                    style={{ marginTop: 'auto', width: '100%', padding: '16px', fontSize: '1.1rem', borderRadius: '15px' }}
                                >
                                    Confirm My Journey
                                </motion.button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* SEPARATE COMPONENTS */}
            {/* Sections removed (moved to separate routes) */}

        </section>
    );
};

export default CustomizePath;
