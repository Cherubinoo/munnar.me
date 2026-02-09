import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/admin') return 'Dashboard';
        if (path === '/admin/analytics') return 'Analytics';
        if (path === '/admin/content') return 'Content Management';
        if (path === '/admin/spots') return 'Manage Spots';
        if (path === '/admin/campaigns') return 'Email Campaigns';
        return 'Admin Panel';
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f3f4f6' }}>
            {/* Sidebar */}
            <aside style={{
                width: isSidebarOpen ? '260px' : '80px',
                background: '#1f2937',
                color: 'white',
                transition: 'width 0.3s',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'space-between' : 'center' }}>
                    {isSidebarOpen && <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Munnar Admin</h2>}
                    <button onClick={() => setSidebarOpen(!isSidebarOpen)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>
                        ☰
                    </button>
                </div>

                <nav style={{ flex: 1, padding: '1rem' }}>
                    <NavLink to="/admin" end className={({ isActive }) => `admin-link ${isActive ? 'active' : ''}`} style={navStyle}>
                        <span>📊</span> {isSidebarOpen && "Dashboard"}
                    </NavLink>
                    <NavLink to="/admin/analytics" className={({ isActive }) => `admin-link ${isActive ? 'active' : ''}`} style={navStyle}>
                        <span>📈</span> {isSidebarOpen && "Analytics"}
                    </NavLink>
                    <NavLink to="/admin/content" className={({ isActive }) => `admin-link ${isActive ? 'active' : ''}`} style={navStyle}>
                        <span>✏️</span> {isSidebarOpen && "Content Management"}
                    </NavLink>
                    <NavLink to="/admin/spots" className={({ isActive }) => `admin-link ${isActive ? 'active' : ''}`} style={navStyle}>
                        <span>📍</span> {isSidebarOpen && "Manage Spots"}
                    </NavLink>
                    <NavLink to="/admin/campaigns" className={({ isActive }) => `admin-link ${isActive ? 'active' : ''}`} style={navStyle}>
                        <span>📧</span> {isSidebarOpen && "Email Campaigns"}
                    </NavLink>
                    <button 
                        onClick={() => window.open('http://localhost:8000/admin/api/user/create-superuser/', '_blank')}
                        style={{ 
                            ...navStyle, 
                            width: '100%', 
                            border: 'none', 
                            cursor: 'pointer', 
                            textAlign: 'left',
                            background: 'transparent',
                            color: '#d1d5db'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#374151';
                            e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#d1d5db';
                        }}
                    >
                        <span>👑</span> {isSidebarOpen && "Create Super User"}
                    </button>
                </nav>

                <div style={{ padding: '1rem', borderTop: '1px solid #374151' }}>
                    <button onClick={handleLogout} style={{ ...navStyle, width: '100%', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                        <span>🚪</span> {isSidebarOpen && "Logout"}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <header style={{ background: 'white', padding: '1rem 2rem', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, color: '#111827' }}>{getPageTitle()}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ color: '#6b7280' }}>Welcome, {user?.name}</span>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#3b82f6', overflow: 'hidden', border: '2px solid #e5e7eb' }}>
                            <img src={user?.avatar || 'https://via.placeholder.com/40'} alt="Admin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                    </div>
                </header>
                <div style={{ padding: '2rem', flex: 1, overflowY: 'auto', background: '#f9fafb' }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

const navStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    color: '#d1d5db',
    textDecoration: 'none',
    borderRadius: '8px',
    marginBottom: '8px',
    background: 'transparent',
    transition: 'all 0.2s'
};

export default AdminLayout;
