import React, { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import LoadingSkeleton from '../components/LoadingSkeleton';

const EmailCampaigns = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingCampaign, setEditingCampaign] = useState(null);
    const [stats, setStats] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        subject: '',
        body: '',
        html_body: '',
        send_to_all: true,
        recipient_emails: [],
        scheduled_at: ''
    });
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (user && user.is_admin) {
            fetchCampaigns();
            fetchStats();
        } else if (user && !user.is_admin) {
            showToast('You need admin privileges to access email campaigns', 'error');
        } else {
            // User not logged in - this should be handled by ProtectedRoute
            setLoading(false);
        }
    }, [user]);

    const fetchCampaigns = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(API_ENDPOINTS.CAMPAIGNS, {
                headers: {
                    'Authorization': token ? `Bearer ${token}` : '',
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setCampaigns(data);
            } else if (response.status === 401) {
                showToast('Please log in as an admin to access campaigns', 'error');
                setCampaigns([]);
            } else if (response.status === 403) {
                showToast('You do not have permission to access campaigns', 'error');
                setCampaigns([]);
            }
        } catch (error) {
            console.error('Failed to fetch campaigns:', error);
            showToast('Failed to load campaigns', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(API_ENDPOINTS.CAMPAIGN_STATS, {
                headers: {
                    'Authorization': token ? `Bearer ${token}` : '',
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            } else if (response.status === 401 || response.status === 403) {
                // Not authorized - user might not be admin
                console.warn('Not authorized to view campaign stats');
                setStats(null);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    const handleCreate = async () => {
        try {
            const token = localStorage.getItem('token');
            const payload = {
                ...formData,
                recipient_emails: formData.send_to_all ? [] : formData.recipient_emails
            };
            
            const response = await fetch(API_ENDPOINTS.CAMPAIGNS, {
                method: 'POST',
                headers: {
                    'Authorization': token ? `Bearer ${token}` : '',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                showToast('Campaign created successfully', 'success');
                setShowCreateModal(false);
                resetForm();
                fetchCampaigns();
                fetchStats();
            } else {
                const error = await response.json();
                showToast(error.error || 'Failed to create campaign', 'error');
            }
        } catch (error) {
            console.error('Failed to create campaign:', error);
            showToast('Failed to create campaign', 'error');
        }
    };

    const handleUpdate = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const payload = {
                ...formData,
                recipient_emails: formData.send_to_all ? [] : formData.recipient_emails
            };
            
            const response = await fetch(API_ENDPOINTS.CAMPAIGN(id), {
                method: 'PATCH',
                headers: {
                    'Authorization': token ? `Bearer ${token}` : '',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                showToast('Campaign updated successfully', 'success');
                setEditingCampaign(null);
                resetForm();
                fetchCampaigns();
                fetchStats();
            } else {
                const error = await response.json();
                showToast(error.error || 'Failed to update campaign', 'error');
            }
        } catch (error) {
            console.error('Failed to update campaign:', error);
            showToast('Failed to update campaign', 'error');
        }
    };

    const handleSend = async (campaignId) => {
        if (!window.confirm('Are you sure you want to send this campaign to all recipients?')) {
            return;
        }

        setSending(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(API_ENDPOINTS.CAMPAIGN_SEND(campaignId), {
                method: 'POST',
                headers: {
                    'Authorization': token ? `Bearer ${token}` : '',
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                showToast(`Campaign sent! ${data.sent_count} emails sent, ${data.failed_count} failed`, 'success');
                fetchCampaigns();
                fetchStats();
            } else {
                const error = await response.json();
                showToast(error.error || 'Failed to send campaign', 'error');
            }
        } catch (error) {
            console.error('Failed to send campaign:', error);
            showToast('Failed to send campaign', 'error');
        } finally {
            setSending(false);
        }
    };

    const handleTestSend = async (campaignId) => {
        const email = prompt('Enter test email address:', user?.email || '');
        if (!email) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(API_ENDPOINTS.CAMPAIGN_TEST(campaignId), {
                method: 'POST',
                headers: {
                    'Authorization': token ? `Bearer ${token}` : '',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            if (response.ok) {
                showToast(`Test email sent to ${email}`, 'success');
            } else {
                const error = await response.json();
                showToast(error.error || 'Failed to send test email', 'error');
            }
        } catch (error) {
            console.error('Failed to send test email:', error);
            showToast('Failed to send test email', 'error');
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            subject: '',
            body: '',
            html_body: '',
            send_to_all: true,
            recipient_emails: [],
            scheduled_at: ''
        });
    };

    const openEditModal = (campaign) => {
        setEditingCampaign(campaign.id);
        setFormData({
            title: campaign.title,
            subject: campaign.subject,
            body: campaign.body,
            html_body: campaign.html_body || '',
            send_to_all: campaign.send_to_all,
            recipient_emails: campaign.recipient_emails || [],
            scheduled_at: campaign.scheduled_at || ''
        });
        setShowCreateModal(true);
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    // Show access denied message if user is not admin
    if (!user || !user.is_admin) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
                <h2 style={{ color: '#ef4444', marginBottom: '1rem' }}>Access Denied</h2>
                <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                    You need admin privileges to access email campaigns.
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
                <h2 style={{ margin: 0, color: '#111827', fontSize: '1.8rem' }}>Email Campaigns</h2>
                <button
                    onClick={() => {
                        resetForm();
                        setEditingCampaign(null);
                        setShowCreateModal(true);
                    }}
                    style={{
                        padding: '10px 20px',
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.95rem',
                        fontWeight: '500'
                    }}
                >
                    + Create Campaign
                </button>
            </div>

            {/* Stats Cards */}
            {stats && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <StatCard title="Total Campaigns" value={stats.total_campaigns} icon="📧" color="#3b82f6" />
                    <StatCard title="Sent" value={stats.sent_campaigns} icon="✅" color="#10b981" />
                    <StatCard title="Drafts" value={stats.draft_campaigns} icon="📝" color="#f59e0b" />
                    <StatCard title="Emails Sent" value={stats.total_emails_sent} icon="📨" color="#8b5cf6" />
                    <StatCard title="Success Rate" value={`${stats.success_rate.toFixed(1)}%`} icon="📊" color="#10b981" />
                </div>
            )}

            {/* Campaigns List */}
            <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Title</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Subject</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Status</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Recipients</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Sent</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {campaigns.map((campaign) => (
                            <tr key={campaign.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                <td style={{ padding: '1rem', color: '#111827' }}>{campaign.title}</td>
                                <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.9rem' }}>{campaign.subject}</td>
                                <td style={{ padding: '1rem' }}>
                                    <StatusBadge status={campaign.status} />
                                </td>
                                <td style={{ padding: '1rem', color: '#6b7280' }}>
                                    {campaign.send_to_all ? 'All Users' : campaign.recipient_count}
                                </td>
                                <td style={{ padding: '1rem', color: '#6b7280' }}>
                                    {campaign.sent_count}/{campaign.total_recipients}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {campaign.status === 'draft' && (
                                            <>
                                                <button
                                                    onClick={() => openEditModal(campaign)}
                                                    style={{ padding: '6px 12px', background: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleSend(campaign.id)}
                                                    disabled={sending}
                                                    style={{ padding: '6px 12px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}
                                                >
                                                    Send
                                                </button>
                                            </>
                                        )}
                                        <button
                                            onClick={() => handleTestSend(campaign.id)}
                                            style={{ padding: '6px 12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}
                                        >
                                            Test
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {campaigns.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>
                        No campaigns yet. Create your first campaign to get started!
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {showCreateModal && (
                <CampaignModal
                    formData={formData}
                    setFormData={setFormData}
                    editingCampaign={editingCampaign}
                    onClose={() => {
                        setShowCreateModal(false);
                        setEditingCampaign(null);
                        resetForm();
                    }}
                    onSave={editingCampaign ? () => handleUpdate(editingCampaign) : handleCreate}
                />
            )}
        </div>
    );
};

const StatCard = ({ title, value, icon, color }) => (
    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: `4px solid ${color}` }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{icon}</div>
        <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '0.5rem' }}>{title}</div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>{value}</div>
    </div>
);

const StatusBadge = ({ status }) => {
    const colors = {
        draft: { bg: '#f3f4f6', color: '#6b7280' },
        scheduled: { bg: '#dbeafe', color: '#3b82f6' },
        sending: { bg: '#fef3c7', color: '#f59e0b' },
        sent: { bg: '#d1fae5', color: '#10b981' },
        cancelled: { bg: '#fee2e2', color: '#ef4444' }
    };
    const style = colors[status] || colors.draft;
    return (
        <span style={{
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '0.85rem',
            fontWeight: '500',
            background: style.bg,
            color: style.color
        }}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
};


const CampaignModal = ({ formData, setFormData, editingCampaign, onClose, onSave }) => {
    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0,0,0,0.5)',
                zIndex: 1000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem'
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: 'white',
                    padding: '2rem',
                    borderRadius: '12px',
                    maxWidth: '800px',
                    width: '100%',
                    maxHeight: '90vh',
                    overflow: 'auto'
                }}
            >
                <h2 style={{ margin: '0 0 1.5rem 0' }}>{editingCampaign ? 'Edit Campaign' : 'Create Campaign'}</h2>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Title</label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                            placeholder="Campaign title"
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Subject</label>
                        <input
                            type="text"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                            placeholder="Email subject"
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                            Body (Plain Text)
                            <span style={{ fontSize: '0.85rem', color: '#6b7280', marginLeft: '0.5rem' }}>
                                Use {{name}} and {{email}} for personalization
                            </span>
                        </label>
                        <textarea
                            value={formData.body}
                            onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                            rows={6}
                            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', fontFamily: 'monospace' }}
                            placeholder="Email body (plain text)"
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>HTML Body (Optional)</label>
                        <textarea
                            value={formData.html_body}
                            onChange={(e) => setFormData({ ...formData, html_body: e.target.value })}
                            rows={8}
                            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', fontFamily: 'monospace' }}
                            placeholder="HTML email body (optional)"
                        />
                    </div>

                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={formData.send_to_all}
                                onChange={(e) => setFormData({ ...formData, send_to_all: e.target.checked })}
                            />
                            <span>Send to all users</span>
                        </label>
                    </div>

                    {!formData.send_to_all && (
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Recipient Emails (comma-separated)</label>
                            <input
                                type="text"
                                value={formData.recipient_emails.join(', ')}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    recipient_emails: e.target.value.split(',').map((emailAddr) => emailAddr.trim()).filter((emailAddr) => emailAddr)
                                })}
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                                placeholder="email1@example.com, email2@example.com"
                            />
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                        <button
                            onClick={onClose}
                            style={{ padding: '10px 20px', background: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onSave}
                            style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                        >
                            {editingCampaign ? 'Update' : 'Create'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmailCampaigns;

