import React, { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';

const MaintenanceMode = ({ children }) => {
    const [maintenance, setMaintenance] = useState({ is_maintenance_mode: false, maintenance_message: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkMaintenance = async () => {
            try {
                const response = await fetch(API_ENDPOINTS.MAINTENANCE_CHECK);
                if (response.ok) {
                    const data = await response.json();
                    setMaintenance(data);
                }
            } catch (error) {
                console.error('Failed to check maintenance status:', error);
            } finally {
                setLoading(false);
            }
        };
        checkMaintenance();
        // Check every 30 seconds
        const interval = setInterval(checkMaintenance, 30000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return null; // Or a loading spinner
    }

    if (maintenance.is_maintenance_mode) {

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '2rem',
            textAlign: 'center'
        }}>
            <div style={{
                background: 'white',
                borderRadius: '24px',
                padding: '3rem',
                maxWidth: '600px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔧</div>
                <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#1f2937' }}>
                    Site Under Maintenance
                </h1>
                <p style={{ fontSize: '1.1rem', color: '#6b7280', lineHeight: '1.6' }}>
                    {maintenance.maintenance_message || 'We are currently performing scheduled maintenance. Please check back soon.'}
                </p>
            </div>
        </div>
    );
    }

    return <>{children}</>;
};

export default MaintenanceMode;

