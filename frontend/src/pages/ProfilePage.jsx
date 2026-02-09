import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const ProfilePage = () => {
    const { user, logout, updateUser, loading } = useAuth();
    const navigate = useNavigate();

    // Edit State
    const [isEditMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({ name: '', phone: '', email: '', avatar: '' });
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');

    // Define handlers before early returns
    const handleLogout = () => {
        if (window.confirm('Are you sure you want to sign out?')) {
            logout();
            navigate('/', { replace: true });
        }
    };

    const openEditModal = () => {
        if (!user) return;
        setEditData({
            name: user.name || '',
            phone: user.phone || '',
            email: user.email || '',
            avatar: user.avatar || ''
        });
        setEditMode(true);
        setSaveMessage('');
    };

    // Show loading state while checking user data
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                fontSize: '1.2rem',
                color: 'var(--text-secondary)'
            }}>
                Loading...
            </div>
        );
    }

    // If no user, show empty state instead of redirecting
    if (!user) {
        return (
            <section style={{ padding: '8rem 1rem 4rem', minHeight: '100vh', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2rem' }}>
                <h2 style={{ fontSize: '2rem', color: 'var(--text-secondary)' }}>No Profile Found</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Please log in to view your profile.</p>
                <button
                    onClick={() => navigate('/')}
                    className="btn-primary"
                >
                    Go to Home
                </button>
            </section>
        );
    }

    const handleSaveProfile = async () => {
        if (!editData.name.trim()) {
            setSaveMessage('Name is required');
            return;
        }

        // Validate email format if provided
        if (editData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.email)) {
            setSaveMessage('Please enter a valid email address');
            return;
        }

        setIsSaving(true);
        setSaveMessage('');

        try {
            await updateUser(editData);
            setSaveMessage('Profile updated successfully! Check your email for confirmation.');
            setTimeout(() => {
                setEditMode(false);
                setSaveMessage('');
            }, 2000);
        } catch (error) {
            setSaveMessage('Failed to update profile. Please try again.');
            console.error('Update error:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const capitalize = (str) => {
        if (!str) return '';
        return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
    };

    const trails = user.trails || [];

    // Calculate stats from real user data (journeys/trails)
    const calculateLevel = (count) => {
        if (count > 5) return { label: 'Ranger', color: '#10b981', icon: '🌲' };
        if (count > 2) return { label: 'Scout', color: '#f59e0b', icon: '🧭' };
        return { label: 'Novice', color: '#8b5cf6', icon: '🎒' };
    };

    const level = calculateLevel(trails.length);
    // Calculate total spots from actual journey data
    const totalSpots = trails.reduce((acc, trail) => {
        if (trail.spots && Array.isArray(trail.spots)) {
            return acc + trail.spots.length;
        }
        return acc;
    }, 0);
    // Estimate distance based on spots (average 4.2km per spot)
    const totalKm = (totalSpots * 4.2).toFixed(1);

    // Badges based on real user achievements
    const badges = [
        { id: 1, name: 'First Step', icon: '🦶', unlocked: trails.length > 0, desc: 'Created your first journey' },
        { id: 2, name: 'Munnar Explorer', icon: '🍃', unlocked: totalSpots > 5, desc: 'Visited 5+ locations' },
        { id: 3, name: 'Peak Conqueror', icon: '⛰️', unlocked: trails.some(t => t.name && t.name.toLowerCase().includes('peak')), desc: 'Planned a high-altitude trip' },
        { id: 4, name: 'Early Bird', icon: '🌅', unlocked: trails.some(t => {
            // Check if any journey has a start_date before 6 AM
            if (t.start_date) {
                const startDate = new Date(t.start_date);
                return startDate.getHours() < 6;
            }
            return false;
        }), desc: 'Started a trip before 6 AM' },
    ];

    const upcomingTrip = trails.length > 0 ? trails[trails.length - 1] : null;
    const historyTrips = trails.length > 1 ? trails.slice(0, trails.length - 1).reverse() : [];

    return (
        <section style={{ padding: '8rem 1rem 4rem', minHeight: '100vh', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            {/* HERO PROFILE CARD */}
            <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                style={{
                    background: 'var(--bg-secondary)',
                    borderRadius: '32px',
                    padding: '3rem',
                    border: '1px solid var(--glass-border)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '3rem',
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                {/* Background Decoration */}
                <div style={{ position: 'absolute', top: '-50%', right: '-10%', width: '400px', height: '400px', background: 'var(--accent-color)', opacity: 0.05, borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

                {/* Avatar Section */}
                <div style={{ position: 'relative' }}>
                    <div style={{
                        width: '160px', height: '160px', borderRadius: '50%', overflow: 'hidden',
                        border: '4px solid var(--bg-primary)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', background: 'white'
                    }}>
                        <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{
                        position: 'absolute', bottom: '10px', right: '10px', background: level.color,
                        padding: '6px 16px', borderRadius: '20px', color: 'white', fontWeight: 'bold', fontSize: '0.9rem',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: '6px'
                    }}>
                        {level.icon} {level.label}
                    </div>
                </div>

                {/* Info Section */}
                <div style={{ flex: 1 }}>
                    <h1 style={{ fontSize: '3.5rem', margin: 0, lineHeight: 1.1 }}>
                        <span style={{ fontSize: '1.5rem', display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 'normal' }}>Welcome back,</span>
                        {capitalize(user.name)}
                    </h1>
                    <div style={{ marginTop: '1.5rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                        <div>
                            <span style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Contact</span>
                            <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user.phone || user.email || 'No contact info'}</span>
                        </div>
                        <div>
                            <span style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Member Since</span>
                            <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user.joined_at ? new Date(user.joined_at).getFullYear() : new Date().getFullYear()}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', zIndex: 10, position: 'relative' }}>
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openEditModal();
                        }}
                        className="btn-primary"
                        style={{
                            padding: '12px 30px',
                            fontSize: '1rem',
                            borderRadius: '50px',
                            cursor: 'pointer',
                            border: 'none',
                            position: 'relative',
                            zIndex: 10
                        }}
                        type="button"
                    >
                        Edit Profile
                    </button>
                    {/* Admin Panel - Only visible to admin users */}
                    {user.role === 'admin' && (
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                navigate('/admin');
                            }}
                            style={{
                                padding: '12px 30px',
                                fontSize: '1rem',
                                borderRadius: '50px',
                                border: '1px solid #3b82f6',
                                color: '#3b82f6',
                                background: 'transparent',
                                cursor: 'pointer',
                                transition: 'all 0.3s',
                                position: 'relative',
                                zIndex: 10,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                            type="button"
                            onMouseEnter={(e) => {
                                e.target.style.background = '#3b82f6';
                                e.target.style.color = 'white';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.background = 'transparent';
                                e.target.style.color = '#3b82f6';
                            }}
                        >
                            🔧 Admin Dashboard
                        </button>
                    )}
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleLogout();
                        }}
                        style={{
                            padding: '12px 30px',
                            fontSize: '1rem',
                            borderRadius: '50px',
                            border: '1px solid #ef4444',
                            color: '#ef4444',
                            background: 'transparent',
                            cursor: 'pointer',
                            transition: 'all 0.3s',
                            position: 'relative',
                            zIndex: 10
                        }}
                        type="button"
                        onMouseEnter={(e) => {
                            e.target.style.background = '#ef4444';
                            e.target.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.background = 'transparent';
                            e.target.style.color = '#ef4444';
                        }}
                    >
                        Sign Out
                    </button>
                </div>
            </motion.div>

            {/* DASHBOARD GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                {/* 1. STATS COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Quick Stats Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '24px', textAlign: 'center' }}>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--accent-color)', display: 'block' }}>{trails.length}</span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Journeys</span>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '24px', textAlign: 'center' }}>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#3b82f6', display: 'block' }}>{totalSpots}</span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Spots Visited</span>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '24px', textAlign: 'center' }}>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#ec4899', display: 'block' }}>{totalKm}</span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Dist. (km)</span>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '24px', textAlign: 'center' }}>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#10b981', display: 'block' }}>0</span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Reviews</span>
                        </div>
                    </div>

                    {/* Badges Section */}
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: '32px' }}>
                        <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem' }}>Achievements</h3>
                        <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '10px' }}>
                            {badges.map(badge => (
                                <div key={badge.id} style={{
                                    minWidth: '100px', textAlign: 'center', opacity: badge.unlocked ? 1 : 0.4,
                                    filter: badge.unlocked ? 'none' : 'grayscale(1)'
                                }}>
                                    <div style={{
                                        width: '70px', height: '70px', background: badge.unlocked ? 'var(--bg-primary)' : 'rgba(0,0,0,0.1)',
                                        borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '2rem', margin: '0 auto 10px', border: badge.unlocked ? '2px solid var(--accent-color)' : 'none'
                                    }}>
                                        {badge.icon}
                                    </div>
                                    <span style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block' }}>{badge.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2. ITINERARY COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Upcoming Trip Card */}
                    <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '32px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '8px', background: 'var(--accent-color)' }} />
                        <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                            Next Adventure
                            {upcomingTrip && <span style={{ fontSize: '0.8rem', background: '#dcfce7', color: '#166534', padding: '4px 12px', borderRadius: '20px' }}>CONFIRMED</span>}
                        </h3>

                        {upcomingTrip ? (
                            <div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{upcomingTrip.name}</h2>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                                    {upcomingTrip.startDate ? `${new Date(upcomingTrip.startDate).toLocaleDateString()} - ${new Date(upcomingTrip.endDate).toLocaleDateString()} ` : 'Date not set'}
                                </p>

                                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                                    {upcomingTrip.spots?.slice(0, 3).map((spot, i) => (
                                        <img key={i} src={spot.image} style={{ width: '60px', height: '60px', borderRadius: '12px', objectFit: 'cover' }} alt="Spot" />
                                    ))}
                                    {upcomingTrip.spots?.length > 3 && (
                                        <div style={{ width: '60px', height: '60px', borderRadius: '12px', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                            +{upcomingTrip.spots.length - 3}
                                        </div>
                                    )}
                                </div>

                                <button onClick={() => navigate('/gallery', { state: { trailId: upcomingTrip.id } })} className="btn-primary" style={{ width: '100%', padding: '14px', borderRadius: '16px' }}>
                                    View Itinerary Details
                                </button>
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>No upcoming trips.</p>
                                <button onClick={() => navigate('/customize-path')} className="btn-primary">Plan a Trip</button>
                            </div>
                        )}
                    </div>

                    {/* Recent History */}
                    {historyTrips.length > 0 && (
                        <div>
                            <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', marginLeft: '1rem' }}>Past Explorations</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {historyTrips.map(trip => (
                                    <div key={trip.id} className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div>
                                            <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{trip.name}</h4>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                {trip.spots?.length || 0} locations completed · View Map
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => navigate('/gallery', { state: { trailId: trip.id } })}
                                            style={{ background: 'var(--bg-secondary)', border: 'none', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                        >
                                            ➔
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>

            </div>

            {/* Edit Profile Modal */}
            <AnimatePresence>
                {isEditMode && (
                    <div
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0,0,0,0.6)',
                            zIndex: 2000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '1rem'
                        }}
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setEditMode(false);
                            }
                        }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                background: 'white',
                                padding: '2rem',
                                borderRadius: '20px',
                                width: '450px',
                                maxWidth: '100%',
                                maxHeight: '90vh',
                                overflow: 'auto'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ margin: 0, color: '#1f2937', fontSize: '1.5rem' }}>Edit Profile</h3>
                                <button
                                    onClick={() => setEditMode(false)}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        fontSize: '1.5rem',
                                        cursor: 'pointer',
                                        color: '#6b7280',
                                        padding: '0',
                                        width: '30px',
                                        height: '30px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    ×
                                </button>
                            </div>

                            {saveMessage && (
                                <div style={{
                                    padding: '12px',
                                    borderRadius: '8px',
                                    marginBottom: '1rem',
                                    background: saveMessage.includes('successfully') ? '#dcfce7' : '#fee2e2',
                                    color: saveMessage.includes('successfully') ? '#166534' : '#991b1b',
                                    fontSize: '0.9rem'
                                }}>
                                    {saveMessage}
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {/* Name Field */}
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151', fontWeight: '500' }}>
                                        Name <span style={{ color: '#ef4444' }}>*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={editData.name}
                                        onChange={(e) => {
                                            setEditData({ ...editData, name: e.target.value });
                                            setSaveMessage('');
                                        }}
                                        style={{ ...inputStyle, width: '100%' }}
                                        placeholder="Your Name"
                                        required
                                    />
                                </div>

                                {/* Email Field */}
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151', fontWeight: '500' }}>
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={editData.email}
                                        onChange={(e) => {
                                            setEditData({ ...editData, email: e.target.value });
                                            setSaveMessage('');
                                        }}
                                        style={{ ...inputStyle, width: '100%' }}
                                        placeholder="your.email@example.com"
                                    />
                                    <small style={{ color: '#6b7280', fontSize: '0.85rem', display: 'block', marginTop: '0.25rem' }}>
                                        You'll receive an email if this changes
                                    </small>
                                </div>

                                {/* Phone Field */}
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151', fontWeight: '500' }}>
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={editData.phone}
                                        onChange={(e) => {
                                            setEditData({ ...editData, phone: e.target.value });
                                            setSaveMessage('');
                                        }}
                                        style={{ ...inputStyle, width: '100%' }}
                                        placeholder="+91 9876543210"
                                    />
                                    <small style={{ color: '#6b7280', fontSize: '0.85rem', display: 'block', marginTop: '0.25rem' }}>
                                        You'll receive an email if this changes
                                    </small>
                                </div>

                                {/* Avatar Field */}
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151', fontWeight: '500' }}>
                                        Avatar URL
                                    </label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <img
                                            src={editData.avatar || user.avatar || 'https://via.placeholder.com/60'}
                                            style={{
                                                width: '60px',
                                                height: '60px',
                                                borderRadius: '50%',
                                                objectFit: 'cover',
                                                border: '2px solid #e5e7eb'
                                            }}
                                            alt="Avatar"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Avatar URL"
                                            value={editData.avatar}
                                            onChange={(e) => {
                                                setEditData({ ...editData, avatar: e.target.value });
                                                setSaveMessage('');
                                            }}
                                            style={{ ...inputStyle, flex: 1 }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button
                                    onClick={() => {
                                        setEditMode(false);
                                        setSaveMessage('');
                                    }}
                                    disabled={isSaving}
                                    style={{
                                        flex: 1,
                                        padding: '12px',
                                        borderRadius: '10px',
                                        border: '1px solid #e5e7eb',
                                        background: 'transparent',
                                        cursor: isSaving ? 'not-allowed' : 'pointer',
                                        color: '#374151',
                                        fontWeight: '500',
                                        opacity: isSaving ? 0.5 : 1
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveProfile}
                                    disabled={isSaving || !editData.name.trim()}
                                    style={{
                                        flex: 1,
                                        padding: '12px',
                                        borderRadius: '10px',
                                        border: 'none',
                                        background: isSaving || !editData.name.trim() ? '#9ca3af' : '#3b82f6',
                                        color: 'white',
                                        fontWeight: 'bold',
                                        cursor: isSaving || !editData.name.trim() ? 'not-allowed' : 'pointer',
                                        transition: 'background 0.3s'
                                    }}
                                >
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </section>
    );
};

const inputStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '1rem' };

export default ProfilePage;
