import React from 'react';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
    const { user, loading } = useAuth();

    // Show loading state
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

    // If no user, show message instead of blocking
    if (!user) {
        return (
            <div style={{
                padding: '8rem 2rem',
                textAlign: 'center',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem'
            }}>
                <h2 style={{ fontSize: '2rem', color: 'var(--text-secondary)' }}>Access Restricted</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Please log in to access this page.</p>
            </div>
        );
    }

    // Check for admin access if required
    if (requireAdmin && user.role !== 'admin') {
        return (
            <div style={{
                padding: '8rem 2rem',
                textAlign: 'center',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem'
            }}>
                <h2 style={{ fontSize: '2rem', color: 'var(--text-secondary)' }}>🔒 Admin Access Only</h2>
                <p style={{ color: 'var(--text-secondary)' }}>You don't have permission to access this area.</p>
            </div>
        );
    }

    // If user exists (and is admin if required), allow access
    return children;
};

export default ProtectedRoute;
