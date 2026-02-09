import React, { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';

const CATEGORIES = ['Waterfall', 'Viewpoint', 'Lake', 'Dam', 'Garden', 'Wildlife', 'Heritage', 'Adventure', 'Other'];

const ManageSpots = () => {
    const [spots, setSpots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isModalOpen, setModalOpen] = useState(false);
    const [currentSpot, setCurrentSpot] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        image: '',
        ideal_time: '',
        rush_hour: '',
        category: 'Other',
        entry_fee: 0,
        latitude: '',
        longitude: ''
    });

    // Fetch Spots from API
    const fetchSpots = async () => {
        try {
            const response = await fetch(API_ENDPOINTS.SPOTS);
            if (!response.ok) throw new Error('Failed to fetch spots');
            const data = await response.json();
            // Handle paginated response from Django REST Framework
            const spotsArray = data.results || data;
            setSpots(spotsArray);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching spots:', error);
            setError('Failed to load spots. Is the backend running?');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSpots();
    }, []);

    const handleEdit = (spot) => {
        setCurrentSpot(spot);
        setFormData({
            name: spot.name || '',
            description: spot.description || '',
            image: spot.image || '',
            ideal_time: spot.ideal_time || '',
            rush_hour: spot.rush_hour || '',
            category: spot.category || 'Other',
            entry_fee: spot.entry_fee || 0,
            latitude: spot.latitude || '',
            longitude: spot.longitude || ''
        });
        setModalOpen(true);
        setError('');
        setSuccess('');
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this spot? This action cannot be undone.')) {
            try {
                const response = await fetch(API_ENDPOINTS.SPOT_BY_ID(id), { method: 'DELETE' });
                if (!response.ok) throw new Error('Delete failed');
                setSpots(spots.filter(s => s.id !== id));
                setSuccess('Spot deleted successfully!');
                setTimeout(() => setSuccess(''), 3000);
            } catch (error) {
                console.error('Error deleting spot:', error);
                setError('Failed to delete spot');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.name.trim()) {
            setError('Spot name is required');
            return;
        }

        setSaving(true);
        setError('');

        try {
            const url = currentSpot
                ? API_ENDPOINTS.SPOT_BY_ID(currentSpot.id)
                : API_ENDPOINTS.SPOTS;

            const method = currentSpot ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    description: formData.description,
                    image: formData.image,
                    ideal_time: formData.ideal_time,
                    rush_hour: formData.rush_hour,
                    category: formData.category,
                    entry_fee: parseInt(formData.entry_fee) || 0,
                    latitude: parseFloat(formData.latitude) || null,
                    longitude: parseFloat(formData.longitude) || null
                })
            });

            if (response.ok) {
                setModalOpen(false);
                await fetchSpots();
                resetForm();
                setSuccess(currentSpot ? 'Spot updated successfully!' : 'Spot created successfully!');
                setTimeout(() => setSuccess(''), 3000);
            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || 'Save failed');
            }
        } catch (error) {
            console.error('Error saving spot:', error);
            setError(error.message || 'Failed to save spot. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            image: '',
            ideal_time: '',
            rush_hour: '',
            category: 'Other',
            entry_fee: 0,
            latitude: '',
            longitude: ''
        });
        setCurrentSpot(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleImageFile = (file) => {
        if (file.size > 5 * 1024 * 1024) {
            setError('Image must be less than 5MB');
            return;
        }

        // Convert to base64 for preview and storage
        const reader = new FileReader();
        reader.onload = (e) => {
            setFormData({ ...formData, image: e.target.result });
        };
        reader.onerror = () => {
            setError('Failed to read image file');
        };
        reader.readAsDataURL(file);
    };

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px', color: '#6b7280' }}>
            <div>Loading spots...</div>
        </div>
    );

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h3 style={{ margin: 0, color: '#374151', fontSize: '1.5rem' }}>Manage Spots</h3>
                    <p style={{ margin: '0.5rem 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
                        {spots.length} spots in database
                    </p>
                </div>
                <button
                    onClick={() => { resetForm(); setModalOpen(true); }}
                    style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <span style={{ fontSize: '1.2rem' }}>+</span> Add New Spot
                </button>
            </div>

            {/* Messages */}
            {error && (
                <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', marginBottom: '1rem' }}>
                    ⚠️ {error}
                </div>
            )}
            {success && (
                <div style={{ background: '#dcfce7', color: '#166534', padding: '12px 16px', borderRadius: '8px', marginBottom: '1rem' }}>
                    ✓ {success}
                </div>
            )}

            {/* Spots Table */}
            <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                        <tr>
                            <th style={thStyle}>ID</th>
                            <th style={thStyle}>Image</th>
                            <th style={thStyle}>Name</th>
                            <th style={thStyle}>Category</th>
                            <th style={thStyle}>Entry Fee</th>
                            <th style={thStyle}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {spots.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>
                                    No spots found. Click "Add New Spot" to create one.
                                </td>
                            </tr>
                        ) : (
                            spots.map(spot => (
                                <tr key={spot.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background 0.2s' }}>
                                    <td style={tdStyle}>#{spot.id}</td>
                                    <td style={tdStyle}>
                                        <img
                                            src={getSpotImageUrl(spot, '/placeholder.jpg')}
                                            alt={spot.name}
                                            style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover', background: '#f3f4f6' }}
                                            onError={(e) => { e.target.src = 'https://via.placeholder.com/50'; }}
                                        />
                                    </td>
                                    <td style={{ ...tdStyle, fontWeight: '600' }}>
                                        {spot.name}
                                        <div style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 'normal' }}>
                                            {spot.ideal_time && `Best: ${spot.ideal_time}`}
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={{
                                            background: '#e0e7ff',
                                            color: '#3730a3',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.85rem',
                                            fontWeight: '500'
                                        }}>
                                            {spot.category || 'Other'}
                                        </span>
                                    </td>
                                    <td style={tdStyle}>
                                        {spot.entry_fee > 0 ? `₹${spot.entry_fee}` : <span style={{ color: '#10b981' }}>Free</span>}
                                    </td>
                                    <td style={tdStyle}>
                                        <button
                                            onClick={() => handleEdit(spot)}
                                            style={{ color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer', marginRight: '12px', fontWeight: '500' }}
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(spot.id)}
                                            style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal Form */}
            {isModalOpen && (
                <div
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}
                    onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
                >
                    <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', width: '600px', maxWidth: '95%', maxHeight: '90vh', overflow: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0, color: '#1f2937' }}>{currentSpot ? '✏️ Edit Spot' : '➕ Add New Spot'}</h2>
                            <button
                                onClick={() => setModalOpen(false)}
                                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#6b7280' }}
                            >×</button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {/* Basic Info */}
                            <div>
                                <label style={labelStyle}>Spot Name <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g., Echo Point"
                                    required
                                    style={inputStyle}
                                />
                            </div>

                            <div>
                                <label style={labelStyle}>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe this spot..."
                                    style={{ ...inputStyle, height: '100px', resize: 'vertical' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={labelStyle}>Category</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        style={inputStyle}
                                    >
                                        {CATEGORIES.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label style={labelStyle}>Entry Fee (₹)</label>
                                    <input
                                        name="entry_fee"
                                        type="number"
                                        min="0"
                                        value={formData.entry_fee}
                                        onChange={handleChange}
                                        placeholder="0 for free"
                                        style={inputStyle}
                                    />
                                </div>
                            </div>

                            {/* Image Upload Section */}
                            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem', marginTop: '0.5rem' }}>
                                <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    🖼️ Spot Image
                                </label>

                                {/* Image Preview */}
                                {formData.image && (
                                    <div style={{ marginBottom: '1rem', position: 'relative', display: 'inline-block' }}>
                                        <img
                                            src={formData.image}
                                            alt="Preview"
                                            style={{
                                                width: '200px',
                                                height: '150px',
                                                objectFit: 'cover',
                                                borderRadius: '8px',
                                                border: '2px solid #e5e7eb'
                                            }}
                                            onError={(e) => { e.target.src = 'https://via.placeholder.com/200x150?text=Invalid+Image'; }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, image: '' })}
                                            style={{
                                                position: 'absolute',
                                                top: '-8px',
                                                right: '-8px',
                                                width: '24px',
                                                height: '24px',
                                                borderRadius: '50%',
                                                border: 'none',
                                                background: '#ef4444',
                                                color: 'white',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '14px'
                                            }}
                                        >×</button>
                                    </div>
                                )}

                                {/* File Upload Area */}
                                <div
                                    style={{
                                        border: '2px dashed #d1d5db',
                                        borderRadius: '12px',
                                        padding: '2rem',
                                        textAlign: 'center',
                                        background: '#f9fafb',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                    onClick={() => document.getElementById('imageFileInput').click()}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        e.currentTarget.style.borderColor = '#3b82f6';
                                        e.currentTarget.style.background = '#eff6ff';
                                    }}
                                    onDragLeave={(e) => {
                                        e.currentTarget.style.borderColor = '#d1d5db';
                                        e.currentTarget.style.background = '#f9fafb';
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        e.currentTarget.style.borderColor = '#d1d5db';
                                        e.currentTarget.style.background = '#f9fafb';
                                        const file = e.dataTransfer.files[0];
                                        if (file && file.type.startsWith('image/')) {
                                            handleImageFile(file);
                                        }
                                    }}
                                >
                                    <input
                                        id="imageFileInput"
                                        type="file"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) handleImageFile(file);
                                        }}
                                    />
                                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📸</div>
                                    <div style={{ fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>
                                        Click to upload or drag & drop
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                                        PNG, JPG, WEBP up to 5MB
                                    </div>
                                </div>

                                {/* Or enter URL */}
                                <div style={{ marginTop: '1rem' }}>
                                    <details style={{ cursor: 'pointer' }}>
                                        <summary style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                                            Or enter image URL manually
                                        </summary>
                                        <input
                                            name="image"
                                            value={formData.image}
                                            onChange={handleChange}
                                            placeholder="https://example.com/image.jpg"
                                            style={{ ...inputStyle, marginTop: '0.5rem' }}
                                        />
                                    </details>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={labelStyle}>Ideal Time to Visit</label>
                                    <input
                                        name="ideal_time"
                                        value={formData.ideal_time}
                                        onChange={handleChange}
                                        placeholder="e.g., Morning, Sunset"
                                        style={inputStyle}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Rush Hour</label>
                                    <input
                                        name="rush_hour"
                                        value={formData.rush_hour}
                                        onChange={handleChange}
                                        placeholder="e.g., 10 AM - 2 PM"
                                        style={inputStyle}
                                    />
                                </div>
                            </div>

                            {/* Location - Google Maps Placeholder */}
                            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem', marginTop: '0.5rem' }}>
                                <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    📍 Location <span style={{ color: '#6b7280', fontWeight: 'normal' }}>(Google Maps integration coming soon)</span>
                                </label>

                                {/* Map Placeholder */}
                                <div style={{
                                    background: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%)',
                                    borderRadius: '12px',
                                    padding: '2rem',
                                    textAlign: 'center',
                                    border: '1px solid #d1d5db',
                                    marginBottom: '1rem'
                                }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🗺️</div>
                                    <div style={{ fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                                        Google Maps Picker
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                                        Click on map to select location (coming soon)
                                    </div>
                                </div>

                                {/* Manual coordinate input */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '4px', display: 'block' }}>Latitude</label>
                                        <input
                                            name="latitude"
                                            type="number"
                                            step="any"
                                            value={formData.latitude}
                                            onChange={handleChange}
                                            placeholder="e.g., 10.0912"
                                            style={inputStyle}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '4px', display: 'block' }}>Longitude</label>
                                        <input
                                            name="longitude"
                                            type="number"
                                            step="any"
                                            value={formData.longitude}
                                            onChange={handleChange}
                                            placeholder="e.g., 77.0601"
                                            style={inputStyle}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '1.5rem', borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    disabled={saving}
                                    style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: 'white', cursor: 'pointer', fontWeight: '500' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    style={{
                                        padding: '10px 24px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        background: saving ? '#9ca3af' : '#3b82f6',
                                        color: 'white',
                                        cursor: saving ? 'not-allowed' : 'pointer',
                                        fontWeight: '600'
                                    }}
                                >
                                    {saving ? 'Saving...' : (currentSpot ? 'Update Spot' : 'Create Spot')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const thStyle = { padding: '1rem', color: '#6b7280', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' };
const tdStyle = { padding: '1rem', color: '#374151' };
const inputStyle = { padding: '10px 14px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem', width: '100%', boxSizing: 'border-box' };
const labelStyle = { display: 'block', marginBottom: '6px', color: '#374151', fontWeight: '500', fontSize: '0.9rem' };

export default ManageSpots;
