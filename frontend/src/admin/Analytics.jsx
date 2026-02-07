import React, { useState, useEffect } from 'react';

const Analytics = () => {
    const [timeRange, setTimeRange] = useState('7d'); // 7d, 30d, 90d, all
    const [analytics, setAnalytics] = useState({
        pageViews: 0,
        uniqueVisitors: 0,
        bounceRate: 0,
        avgSessionDuration: 0,
        topPages: [],
        trafficSources: [],
        userEngagement: []
    });

    // Mock data - replace with real API calls
    useEffect(() => {
        // Simulate loading analytics data
        setAnalytics({
            pageViews: 12450,
            uniqueVisitors: 3420,
            bounceRate: 32.5,
            avgSessionDuration: 245, // seconds
            topPages: [
                { path: '/', views: 5420, title: 'Homepage' },
                { path: '/gallery', views: 3120, title: 'Gallery' },
                { path: '/services', views: 1890, title: 'Services' },
                { path: '/stories', views: 1520, title: 'Stories' },
                { path: '/profile', views: 500, title: 'Profile' }
            ],
            trafficSources: [
                { source: 'Direct', visitors: 1850, percentage: 54 },
                { source: 'Google Search', visitors: 1200, percentage: 35 },
                { source: 'Social Media', visitors: 250, percentage: 7 },
                { source: 'Referral', visitors: 120, percentage: 4 }
            ],
            userEngagement: [
                { action: 'Journeys Created', count: 856 },
                { action: 'Spots Visited', count: 3420 },
                { action: 'Reviews Posted', count: 128 },
                { action: 'Stories Shared', count: 45 }
            ]
        });
    }, [timeRange]);

    const formatNumber = (num) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    return (
        <div>
            {/* Header with Time Range Selector */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ margin: 0, color: '#111827', fontSize: '1.8rem' }}>Analytics Dashboard</h2>
                <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.9rem',
                        cursor: 'pointer'
                    }}
                >
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                    <option value="all">All time</option>
                </select>
            </div>

            {/* Key Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <MetricCard
                    title="Page Views"
                    value={formatNumber(analytics.pageViews)}
                    change="+12.5%"
                    trend="up"
                    icon="👁️"
                    color="#3b82f6"
                />
                <MetricCard
                    title="Unique Visitors"
                    value={formatNumber(analytics.uniqueVisitors)}
                    change="+8.3%"
                    trend="up"
                    icon="👥"
                    color="#10b981"
                />
                <MetricCard
                    title="Bounce Rate"
                    value={`${analytics.bounceRate}%`}
                    change="-2.1%"
                    trend="down"
                    icon="📊"
                    color="#f59e0b"
                />
                <MetricCard
                    title="Avg. Session"
                    value={formatDuration(analytics.avgSessionDuration)}
                    change="+15s"
                    trend="up"
                    icon="⏱️"
                    color="#8b5cf6"
                />
            </div>

            {/* Charts and Tables Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                {/* Top Pages */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '1.2rem' }}>Top Pages</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {analytics.topPages.map((page, index) => (
                            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#f9fafb', borderRadius: '8px' }}>
                                <div>
                                    <div style={{ fontWeight: '500', color: '#111827' }}>{page.title}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{page.path}</div>
                                </div>
                                <div style={{ fontWeight: '600', color: '#3b82f6' }}>{formatNumber(page.views)}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Traffic Sources */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '1.2rem' }}>Traffic Sources</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {analytics.trafficSources.map((source, index) => (
                            <div key={index}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span style={{ fontWeight: '500', color: '#111827' }}>{source.source}</span>
                                    <span style={{ color: '#6b7280' }}>{source.visitors} ({source.percentage}%)</span>
                                </div>
                                <div style={{ width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                                    <div
                                        style={{
                                            width: `${source.percentage}%`,
                                            height: '100%',
                                            background: index === 0 ? '#3b82f6' : index === 1 ? '#10b981' : index === 2 ? '#f59e0b' : '#8b5cf6',
                                            transition: 'width 0.3s'
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* User Engagement */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '1.2rem' }}>User Engagement</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {analytics.userEngagement.map((item, index) => (
                            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
                                <span style={{ fontWeight: '500', color: '#111827' }}>{item.action}</span>
                                <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#3b82f6' }}>{formatNumber(item.count)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ title, value, change, trend, icon, color }) => (
    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: `4px solid ${color}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
            <div style={{ fontSize: '1.5rem' }}>{icon}</div>
            <span style={{ fontSize: '0.85rem', color: trend === 'up' ? '#10b981' : '#ef4444', fontWeight: '500' }}>
                {change}
            </span>
        </div>
        <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '0.5rem' }}>{title}</div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>{value}</div>
    </div>
);

export default Analytics;

