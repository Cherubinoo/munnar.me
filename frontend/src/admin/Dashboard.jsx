import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_ENDPOINTS } from '../config/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalSpots: 0,
        totalUsers: 0,
        totalJourneys: 0,
        categories: {}
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await fetch(API_ENDPOINTS.STATS);
            if (response.ok) {
                const data = await response.json();
                setStats({
                    totalSpots: data.total_spots || 0,
                    totalUsers: data.total_users || 0,
                    totalJourneys: data.total_journeys || 0,
                    categories: data.categories || {}
                });
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const categoryCount = Object.keys(stats.categories).length;

    return (
        <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <StatCard
                    title="Total Spots"
                    value={loading ? '...' : stats.totalSpots}
                    icon="📍"
                    color="#3b82f6"
                    subtitle="Tourist destinations"
                />
                <StatCard
                    title="Registered Users"
                    value={loading ? '...' : stats.totalUsers}
                    icon="👥"
                    color="#10b981"
                    subtitle="Active accounts"
                />
                <StatCard
                    title="Journeys Planned"
                    value={loading ? '...' : stats.totalJourneys}
                    icon="🗺️"
                    color="#f59e0b"
                    subtitle="Travel itineraries"
                />
                <StatCard
                    title="Categories"
                    value={loading ? '...' : categoryCount}
                    icon="🏷️"
                    color="#8b5cf6"
                    subtitle="Spot types"
                />
            </div>

            {/* Category Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151' }}>📊 Spots by Category</h3>
                    {loading ? (
                        <p style={{ color: '#6b7280' }}>Loading...</p>
                    ) : Object.keys(stats.categories).length === 0 ? (
                        <p style={{ color: '#6b7280' }}>No spots yet. Add spots from "Manage Spots".</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {Object.entries(stats.categories).map(([category, count]) => (
                                <div key={category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#f9fafb', borderRadius: '8px' }}>
                                    <span style={{ fontWeight: '500', color: '#374151' }}>{category}</span>
                                    <span style={{
                                        background: '#e0e7ff',
                                        color: '#3730a3',
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.9rem',
                                        fontWeight: '600'
                                    }}>
                                        {count} spot{count !== 1 ? 's' : ''}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151' }}>📝 Quick Actions</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <ActionItem
                            icon="➕"
                            text="Add New Spot"
                            description="Create a new tourist destination"
                            onClick={() => navigate('/admin/spots')}
                        />
                        <ActionItem
                            icon="👤"
                            text="Manage Users"
                            description="View and edit user accounts"
                            onClick={() => window.open('http://localhost:8000/admin/api/user/', '_blank')}
                        />
                        <ActionItem
                            icon="📊"
                            text="View Analytics"
                            description="Check site traffic and engagement"
                            onClick={() => navigate('/admin/analytics')}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color, subtitle }) => (
    <div style={{
        background: 'white',
        padding: '1.5rem',
        borderRadius: '12px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        borderLeft: `4px solid ${color}`
    }}>
        <div style={{
            width: '50px',
            height: '50px',
            background: `${color}20`,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem'
        }}>
            {icon}
        </div>
        <div>
            <span style={{ display: 'block', color: '#6b7280', fontSize: '0.9rem' }}>{title}</span>
            <span style={{ display: 'block', color: '#111827', fontSize: '1.8rem', fontWeight: 'bold' }}>{value}</span>
            {subtitle && <span style={{ display: 'block', color: '#9ca3af', fontSize: '0.8rem' }}>{subtitle}</span>}
        </div>
    </div>
);

const ActionItem = ({ icon, text, description, onClick }) => (
    <div 
        onClick={onClick}
        style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            background: '#f9fafb',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: '1px solid transparent'
        }}
        onMouseEnter={(e) => {
            e.currentTarget.style.background = '#f3f4f6';
            e.currentTarget.style.borderColor = '#d1d5db';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
        }}
        onMouseLeave={(e) => {
            e.currentTarget.style.background = '#f9fafb';
            e.currentTarget.style.borderColor = 'transparent';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
        }}
    >
        <span style={{ fontSize: '1.5rem' }}>{icon}</span>
        <div>
            <div style={{ fontWeight: '500', color: '#374151' }}>{text}</div>
            <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{description}</div>
        </div>
    </div>
);

export default Dashboard;
