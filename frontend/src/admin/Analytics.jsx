import React, { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const Analytics = () => {
    const { user } = useAuth();
    const [timeRange, setTimeRange] = useState('7d');
    const [loading, setLoading] = useState(true);
    const [analytics, setAnalytics] = useState({
        summary: {
            total_requests: 0,
            total_errors: 0,
            avg_response_time: 0,
            unique_users: 0,
            unique_endpoints: 0
        },
        time_series: [],
        endpoint_stats: [],
        status_distribution: [],
        response_times: { fast: 0, medium: 0, slow: 0 },
        user_activity: []
    });

    // Fetch real analytics data from API
    useEffect(() => {
        const fetchAnalytics = async () => {
            if (!user || !user.is_admin) return;
            
            setLoading(true);
            try {
                const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
                const token = localStorage.getItem('token');
                const response = await fetch(`${API_ENDPOINTS.ANALYTICS}?days=${days}`, {
                    headers: {
                        'Authorization': token ? `Bearer ${token}` : '',
                        'Content-Type': 'application/json'
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    setAnalytics(data);
                } else if (response.status === 401 || response.status === 403) {
                    console.warn('Not authorized to view analytics. Please log in as admin.');
                    // Set empty analytics data
                    setAnalytics({
                        summary: {
                            total_requests: 0,
                            total_errors: 0,
                            avg_response_time: 0,
                            unique_users: 0,
                            unique_endpoints: 0
                        },
                        time_series: [],
                        endpoint_stats: [],
                        status_distribution: [],
                        response_times: { fast: 0, medium: 0, slow: 0 },
                        user_activity: []
                    });
                }
            } catch (error) {
                console.error('Failed to fetch analytics:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, [timeRange, user]);

    const formatNumber = (num) => {
        if (!num) return '0';
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    };

    const formatMs = (ms) => {
        if (!ms) return '0ms';
        if (ms < 1000) return `${ms.toFixed(0)}ms`;
        return `${(ms / 1000).toFixed(2)}s`;
    };

    // Calculate max value for graph scaling
    const maxRequests = Math.max(...analytics.time_series.map(t => t.requests || 0), 1);
    const maxErrors = Math.max(...analytics.time_series.map(t => t.errors || 0), 1);

    if (loading) {
        return <LoadingSpinner />;
    }

    // Show access denied if user is not admin
    if (!user || !user.is_admin) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
                <h2 style={{ color: '#ef4444', marginBottom: '1rem' }}>Access Denied</h2>
                <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                    You need admin privileges to view analytics.
                </p>
                <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>
                    Please log in with an admin account to continue.
                </p>
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h2 style={{ margin: 0, color: '#111827', fontSize: '1.8rem' }}>API Analytics Dashboard</h2>
                <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        background: 'white'
                    }}
                >
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                    <option value="all">All time</option>
                </select>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <MetricCard
                    title="Total Requests"
                    value={formatNumber(analytics.summary.total_requests)}
                    icon="📊"
                    color="#3b82f6"
                />
                <MetricCard
                    title="Total Errors"
                    value={formatNumber(analytics.summary.total_errors)}
                    icon="⚠️"
                    color="#ef4444"
                />
                <MetricCard
                    title="Avg Response Time"
                    value={formatMs(analytics.summary.avg_response_time)}
                    icon="⏱️"
                    color="#10b981"
                />
                <MetricCard
                    title="Unique Users"
                    value={formatNumber(analytics.summary.unique_users)}
                    icon="👥"
                    color="#8b5cf6"
                />
                <MetricCard
                    title="Unique Endpoints"
                    value={formatNumber(analytics.summary.unique_endpoints)}
                    icon="🔗"
                    color="#f59e0b"
                />
            </div>

            {/* Time Series Graph */}
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
                <h3 style={{ margin: '0 0 1.5rem 0', color: '#374151', fontSize: '1.2rem' }}>Request Timeline</h3>
                <div style={{ position: 'relative', height: '300px', display: 'flex', alignItems: 'flex-end', gap: '2px', padding: '1rem 0' }}>
                    {analytics.time_series.map((point, index) => {
                        const requestHeight = maxRequests > 0 ? (point.requests / maxRequests) * 100 : 0;
                        const errorHeight = maxErrors > 0 ? (point.errors / maxErrors) * 100 : 0;
                        return (
                            <div
                                key={index}
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'flex-end',
                                    gap: '2px',
                                    minWidth: '4px'
                                }}
                                title={`${new Date(point.timestamp).toLocaleTimeString()}: ${point.requests} requests, ${point.errors} errors`}
                            >
                                <div
                                    style={{
                                        width: '100%',
                                        height: `${requestHeight}%`,
                                        background: point.errors > 0 ? '#ef4444' : '#3b82f6',
                                        borderRadius: '2px 2px 0 0',
                                        minHeight: requestHeight > 0 ? '2px' : '0',
                                        transition: 'all 0.3s',
                                        cursor: 'pointer'
                                    }}
                                />
                                {errorHeight > 0 && (
                                    <div
                                        style={{
                                            width: '100%',
                                            height: `${errorHeight}%`,
                                            background: '#dc2626',
                                            borderRadius: '0 0 2px 2px',
                                            minHeight: '2px'
                                        }}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                    <span>{analytics.time_series[0]?.timestamp ? new Date(analytics.time_series[0].timestamp).toLocaleDateString() : ''}</span>
                    <span>{analytics.time_series[analytics.time_series.length - 1]?.timestamp ? new Date(analytics.time_series[analytics.time_series.length - 1].timestamp).toLocaleDateString() : ''}</span>
                </div>
            </div>

            {/* Response Time Graph */}
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
                <h3 style={{ margin: '0 0 1.5rem 0', color: '#374151', fontSize: '1.2rem' }}>Response Time Distribution</h3>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', height: '200px', padding: '1rem 0' }}>
                    {analytics.time_series.map((point, index) => {
                        const maxTime = Math.max(...analytics.time_series.map(t => t.avg_response_time || 0), 1);
                        const height = maxTime > 0 ? ((point.avg_response_time || 0) / maxTime) * 100 : 0;
                        return (
                            <div
                                key={index}
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'flex-end'
                                }}
                                title={`${formatMs(point.avg_response_time)}`}
                            >
                                <div
                                    style={{
                                        width: '100%',
                                        height: `${height}%`,
                                        background: point.avg_response_time > 500 ? '#ef4444' : point.avg_response_time > 100 ? '#f59e0b' : '#10b981',
                                        borderRadius: '4px 4px 0 0',
                                        minHeight: height > 0 ? '4px' : '0',
                                        transition: 'all 0.3s',
                                        cursor: 'pointer'
                                    }}
                                />
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Grid Layout for Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                {/* Top Endpoints */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '1.2rem' }}>Top Endpoints</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {analytics.endpoint_stats.slice(0, 10).map((endpoint, index) => (
                            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#f9fafb', borderRadius: '8px' }}>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: '500', color: '#111827', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {endpoint.path}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
                                        Avg: {formatMs(endpoint.avg_time)} | Errors: {endpoint.errors}
                                    </div>
                                </div>
                                <div style={{ fontWeight: '600', color: '#3b82f6', marginLeft: '1rem' }}>{formatNumber(endpoint.count)}</div>
                            </div>
                        ))}
                        {analytics.endpoint_stats.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>No endpoint data available</div>
                        )}
                    </div>
                </div>

                {/* Status Code Distribution */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '1.2rem' }}>Status Code Distribution</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {analytics.status_distribution.map((status, index) => {
                            const total = analytics.summary.total_requests || 1;
                            const percentage = (status.count / total) * 100;
                            const color = status.status_code < 300 ? '#10b981' : status.status_code < 400 ? '#3b82f6' : status.status_code < 500 ? '#f59e0b' : '#ef4444';
                            return (
                                <div key={index}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: '500', color: '#111827' }}>{status.status_code}</span>
                                        <span style={{ color: '#6b7280' }}>{formatNumber(status.count)} ({percentage.toFixed(1)}%)</span>
                                    </div>
                                    <div style={{ width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div
                                            style={{
                                                width: `${percentage}%`,
                                                height: '100%',
                                                background: color,
                                                transition: 'width 0.3s'
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                        {analytics.status_distribution.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>No status code data available</div>
                        )}
                    </div>
                </div>

                {/* Response Time Categories */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '1.2rem' }}>Response Time Categories</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#f0fdf4', borderRadius: '8px', border: '2px solid #10b981' }}>
                            <span style={{ fontWeight: '500', color: '#111827' }}>Fast (&lt;100ms)</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>{formatNumber(analytics.response_times.fast)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#fffbeb', borderRadius: '8px', border: '2px solid #f59e0b' }}>
                            <span style={{ fontWeight: '500', color: '#111827' }}>Medium (100-500ms)</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f59e0b' }}>{formatNumber(analytics.response_times.medium)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#fef2f2', borderRadius: '8px', border: '2px solid #ef4444' }}>
                            <span style={{ fontWeight: '500', color: '#111827' }}>Slow (&gt;500ms)</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ef4444' }}>{formatNumber(analytics.response_times.slow)}</span>
                        </div>
                    </div>
                </div>

                {/* User Activity */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '1.2rem' }}>Top Active Users</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {analytics.user_activity.slice(0, 10).map((user, index) => (
                            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
                                <div>
                                    <div style={{ fontWeight: '500', color: '#111827' }}>{user.user_email || `User #${user.user_id}`}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>ID: {user.user_id}</div>
                                </div>
                                <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#3b82f6' }}>{formatNumber(user.request_count)}</span>
                            </div>
                        ))}
                        {analytics.user_activity.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>No user activity data available</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ title, value, icon, color }) => (
    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: `4px solid ${color}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
            <div style={{ fontSize: '1.5rem' }}>{icon}</div>
        </div>
        <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '0.5rem' }}>{title}</div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>{value}</div>
    </div>
);

export default Analytics;

