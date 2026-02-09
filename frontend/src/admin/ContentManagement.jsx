import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import API_BASE_URL, { API_ENDPOINTS } from '../config/api';
import TimePicker from '../components/TimePicker';
import { getSpotImageUrl, getImageUrl } from '../utils/imageUtils';

const ContentManagement = () => {
    const [activeSection, setActiveSection] = useState('home');
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef(null);
    const [uploadTarget, setUploadTarget] = useState(null);
    const [availableSpots, setAvailableSpots] = useState([]);
    const [loadingSpots, setLoadingSpots] = useState(true);
    const [showTimePicker, setShowTimePicker] = useState({ show: false, storyId: null, position: { x: 0, y: 0 } });

    // Simple helper to get token if available
    const getToken = () => {
        return localStorage.getItem('token') || '';
    };

    const defaultContent = {
        home: {
            heroTitle: 'munnar.me',
            heroSubtitle: 'Explore the beauty of Munnar',
            heroButtonText: 'Explore',
            bannerDescription: 'Discover the serene hills and tea gardens of Munnar',
            bannerImage: '/frames/1.png'
        },
        services: {
            title: 'Know Our Services',
            description: 'We provide comprehensive travel assistance to make your Munnar experience unforgettable.',
            items: [
                { id: 1, title: '24/7 Live Support', icon: '🎧', desc: 'Always here to assist you, anytime, anywhere.' },
                { id: 2, title: 'Multi-lingual Support', icon: '🌐', desc: 'Communicating in your language for a seamless experience.' },
                { id: 3, title: 'Emergency Support', icon: '🆘', desc: 'Rapid response and assistance for any urgent situation.' },
                { id: 4, title: 'Local Insights', icon: '🏔️', desc: 'Deep knowledge about hidden gems and popular places.' },
                { id: 5, title: 'Authentic Shopping', icon: '🛍️', desc: 'Guide to the best authentic local products and souvenirs.' }
            ],
            contact: { phone: '+91 9876543210', email: 'support@munnar.me', address: 'Munnar, Kerala, India' }
        },
        journey: {
            title: 'Your Journey',
            description: 'Plan your perfect trip to Munnar',
            timelineTitle: 'Curate Your Journey',
            timelineDescription: 'Mark your milestones. Watch the path unfold.',
            packages: []
        },
        designTrail: {
            title: 'Design Your Trail',
            description: 'Craft a journey that resonates with your spirit. Select your dates, entry point, and the wonders you wish to witness.',
            headerImage: '',
            features: [
                { id: 1, title: 'Pick Your Spots', desc: 'Choose from 50+ destinations', icon: '📍' },
                { id: 2, title: 'Set Your Pace', desc: 'Morning, afternoon, or evening', icon: '⏰' },
                { id: 3, title: 'Get Directions', desc: 'Optimized route planning', icon: '🗺️' }
            ]
        },
        stories: {
            title: 'Explore Stories',
            description: 'Every spot has a story. Discover the legends, the beauty, and the moments that await you.',
            headerImage: ''
        },
        ourStory: {
            title: 'Our Story',
            subtitle: 'How it all began',
            mainText: 'We started Munnar.me with a simple belief: the best journeys are the ones you create yourself. Born from a love for the misty hills of Kerala, we wanted to give travelers the power to escape the generic tour packages and find their own path through the Western Ghats. Whether it\'s a sunrise at Kolukkumalai or a quiet walk through the tea gardens, we\'re here to help you find it.',
            missionTitle: 'Our Mission',
            missionText: 'To help travelers discover the authentic beauty of Munnar through personalized experiences.',
            founderImage: '',
            teamImage: ''
        },
        community: {
            title: 'Community Journeys',
            description: 'Trusted by thousands of travelers who found their own path.',
            headerImage: ''
        }
    };

    const [content, setContent] = useState(defaultContent);
    const [storiesList, setStoriesList] = useState([]);
    const [reviewsList, setReviewsList] = useState([]);
    const [loadingReviews, setLoadingReviews] = useState(true);
    const [updatingReview, setUpdatingReview] = useState(null);

    // Fetch stories for Stories Tab
    useEffect(() => {
        const fetchStories = async () => {
            try {
                const response = await fetch(API_ENDPOINTS.STORIES);
                if (response.ok) {
                    const data = await response.json();
                    setStoriesList(data.results || data);
                }
            } catch (error) {
                console.error('Failed to load stories:', error);
            }
        };
        fetchStories();
    }, []);

    // Fetch reviews for Community Journeys Tab
    const fetchReviews = async () => {
        setLoadingReviews(true);
        try {
            const token = getToken();
            // Fetch all reviews including pending ones for admin
            const response = await fetch(`${API_ENDPOINTS.REVIEWS}?admin=true`, {
                headers: {
                    'Authorization': token ? `Bearer ${token}` : '',
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setReviewsList(data.results || data);
            } else {
                console.error('Failed to load reviews:', response.statusText);
            }
        } catch (error) {
            console.error('Failed to load reviews:', error);
        } finally {
            setLoadingReviews(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    // Handle approve/reject review - ensures database update
    const handleReviewAction = async (reviewId, action) => {
        setUpdatingReview(reviewId);
        try {
            const token = getToken();
            
            const response = await fetch(`${API_ENDPOINTS.REVIEWS}${reviewId}/${action}/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                }
            });

            if (response.ok) {
                const updatedReview = await response.json();
                // Update the review in the list with fresh data from database
                setReviewsList(reviewsList.map(review => 
                    review.id === reviewId ? updatedReview : review
                ));
                
                // Refresh from database to ensure consistency
                await fetchReviews();
                
                alert(`Review ${action === 'approve' ? 'approved' : 'rejected'} successfully! Database updated.`);
            } else {
                const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                if (response.status === 401) {
                    alert('Session expired. Please log out and log in again as admin@munnar.me with password admin123');
                    // Optionally redirect to login
                    window.location.href = '/';
                } else {
                    alert(`Failed to ${action} review: ${errorData.error || errorData.detail || 'Unknown error'}`);
                }
            }
        } catch (error) {
            console.error(`Error ${action}ing review:`, error);
            alert(`Error ${action === 'approve' ? 'approving' : 'rejecting'} review. Please check your connection and try again.`);
        } finally {
            setUpdatingReview(null);
        }
    };

    // Load content from database
    useEffect(() => {
        const fetchContent = async () => {
            try {
                // Fetch all sections in parallel
                const [homeRes, servicesRes, journeyRes, designTrailRes, storiesRes, ourStoryRes, communityRes] = await Promise.all([
                    fetch(API_ENDPOINTS.CONTENT_HOME),
                    fetch(API_ENDPOINTS.CONTENT_SERVICES),
                    fetch(API_ENDPOINTS.CONTENT_JOURNEY),
                    fetch(API_ENDPOINTS.CONTENT_DESIGN_TRAIL),
                    fetch(API_ENDPOINTS.CONTENT_STORIES),
                    fetch(API_ENDPOINTS.CONTENT_OUR_STORY),
                    fetch(API_ENDPOINTS.CONTENT_COMMUNITY)
                ]);

                // Helper to safely get JSON
                const getJson = async (res) => res.ok ? await res.json() : {};

                const [homeData, servicesData, journeyData, designTrailData, storiesData, ourStoryData, communityData] = await Promise.all([
                    getJson(homeRes), getJson(servicesRes), getJson(journeyRes), getJson(designTrailRes), getJson(storiesRes), getJson(ourStoryRes), getJson(communityRes)
                ]);

                // Map API Data (Snake Case/Flat) -> State Data (Camel Case/Nested)
                const mappedContent = {
                    home: {
                        heroTitle: homeData.hero_title || defaultContent.home.heroTitle,
                        heroSubtitle: homeData.hero_subtitle || defaultContent.home.heroSubtitle,
                        heroButtonText: homeData.hero_button_text || defaultContent.home.heroButtonText,
                        bannerDescription: homeData.banner_description || defaultContent.home.bannerDescription,
                        bannerImage: homeData.banner_image || defaultContent.home.bannerImage
                    },
                    services: {
                        title: servicesData.title || defaultContent.services.title,
                        description: servicesData.description || defaultContent.services.description,
                        items: (servicesData.items || []).map(item => ({
                            id: item.id,
                            title: item.title,
                            icon: item.icon,
                            desc: item.desc
                        })),
                        contact: {
                            email: servicesData.contact_email || defaultContent.services.contact.email,
                            phone: servicesData.contact_phone || defaultContent.services.contact.phone,
                            address: servicesData.contact_address || defaultContent.services.contact.address
                        }
                    },
                    journey: {
                        title: journeyData.title || defaultContent.journey.title,
                        description: journeyData.description || defaultContent.journey.description,
                        timelineTitle: journeyData.timeline_title || defaultContent.journey.timelineTitle,
                        timelineDescription: journeyData.timeline_description || defaultContent.journey.timelineDescription,
                        packages: (journeyData.packages || []).map(pkg => ({
                            id: pkg.id,
                            title: pkg.title,
                            desc: pkg.desc,
                            image: pkg.image,
                            image2: pkg.image2,
                            // Map spot objects to just IDs for the selector
                            spots: (pkg.spots || []).map(s => s.id)
                        }))
                    },
                    designTrail: {
                        title: designTrailData.title || defaultContent.designTrail.title,
                        description: designTrailData.description || defaultContent.designTrail.description,
                        headerImage: designTrailData.header_image || defaultContent.designTrail.headerImage,
                        features: (designTrailData.features || []).map(f => ({
                            id: f.id,
                            title: f.title,
                            desc: f.desc,
                            icon: f.icon
                        }))
                    },
                    stories: {
                        title: storiesData.title || defaultContent.stories.title,
                        description: storiesData.description || defaultContent.stories.description,
                        headerImage: storiesData.header_image || defaultContent.stories.headerImage
                    },
                    ourStory: {
                        title: ourStoryData.title || defaultContent.ourStory.title,
                        subtitle: ourStoryData.subtitle || defaultContent.ourStory.subtitle,
                        mainText: ourStoryData.main_text || defaultContent.ourStory.mainText,
                        missionTitle: ourStoryData.mission_title || defaultContent.ourStory.missionTitle,
                        missionText: ourStoryData.mission_text || defaultContent.ourStory.missionText,
                        founderImage: ourStoryData.founder_image || defaultContent.ourStory.founderImage,
                        teamImage: ourStoryData.team_image || defaultContent.ourStory.teamImage
                    },
                    community: {
                        title: communityData.title || defaultContent.community.title,
                        description: communityData.description || defaultContent.community.description,
                        headerImage: communityData.header_image || defaultContent.community.headerImage
                    }
                };

                setContent(mappedContent);

            } catch (error) {
                console.error('Failed to load content:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchContent();
    }, []);

    // Fetch spots from database
    useEffect(() => {
        const fetchSpots = async () => {
            try {
                const response = await fetch(API_ENDPOINTS.SPOTS);
                if (response.ok) {
                    const data = await response.json();
                    const spots = data.results || data;
                    setAvailableSpots(spots);
                }
            } catch (error) {
                console.error('Failed to load spots:', error);
            } finally {
                setLoadingSpots(false);
            }
        };
        fetchSpots();
    }, []);

    // Save content to database
    // Manual Save Section
    // Save content to database section by section
    const saveSection = async () => {
        setSaving(true);
        try {
            let endpoint = '';
            let payload = {};
            let method = 'POST'; // Using POST for update-or-create logic in ViewSets

            // Construct payload based on active section
            switch (activeSection) {
                case 'home':
                    endpoint = API_ENDPOINTS.CONTENT_HOME;
                    payload = {
                        hero_title: content.home.heroTitle,
                        hero_subtitle: content.home.heroSubtitle,
                        hero_button_text: content.home.heroButtonText,
                        banner_description: content.home.bannerDescription,
                        banner_image: content.home.bannerImage
                    };
                    break;
                case 'services':
                    endpoint = API_ENDPOINTS.CONTENT_SERVICES;
                    payload = {
                        title: content.services.title,
                        description: content.services.description,
                        contact_email: content.services.contact.email,
                        contact_phone: content.services.contact.phone,
                        contact_address: content.services.contact.address,
                        // items handled by nested logic in ViewSet
                        items: content.services.items.map(item => ({
                            title: item.title,
                            icon: item.icon,
                            desc: item.desc
                        }))
                    };
                    break;
                case 'journey':
                    endpoint = API_ENDPOINTS.CONTENT_JOURNEY;
                    payload = {
                        title: content.journey.title,
                        description: content.journey.description,
                        timeline_title: content.journey.timelineTitle,
                        timeline_description: content.journey.timelineDescription,
                        packages: content.journey.packages.map(pkg => ({
                            title: pkg.title,
                            desc: pkg.desc,
                            image: pkg.image,
                            image2: pkg.image2,
                            spots: pkg.spots || []
                        }))
                    };
                    break;
                case 'designTrail':
                    endpoint = API_ENDPOINTS.CONTENT_DESIGN_TRAIL;
                    payload = {
                        title: content.designTrail.title,
                        description: content.designTrail.description,
                        header_image: content.designTrail.headerImage,
                        features: content.designTrail.features.map(f => ({
                            title: f.title,
                            desc: f.desc,
                            icon: f.icon
                        }))
                    };
                    break;
                case 'stories':
                    endpoint = API_ENDPOINTS.CONTENT_STORIES;
                    payload = {
                        title: content.stories.title,
                        description: content.stories.description,
                        header_image: content.stories.headerImage
                    };
                    break;
                case 'ourStory':
                    endpoint = API_ENDPOINTS.CONTENT_OUR_STORY;
                    payload = {
                        title: content.ourStory.title,
                        subtitle: content.ourStory.subtitle,
                        main_text: content.ourStory.mainText,
                        mission_title: content.ourStory.missionTitle,
                        mission_text: content.ourStory.missionText,
                        founder_image: content.ourStory.founderImage,
                        team_image: content.ourStory.teamImage
                    };
                    break;
                case 'community':
                    endpoint = API_ENDPOINTS.CONTENT_COMMUNITY;
                    payload = {
                        title: content.community.title,
                        description: content.community.description,
                        header_image: content.community.headerImage
                    };
                    break;
                default:
                    throw new Error('Unknown section');
            }

            const response = await fetch(endpoint, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                setSaved(true);
                alert('Saved successfully!');
                setTimeout(() => setSaved(false), 2000);
            } else {
                alert(`Failed to save. Status: ${response.status} ${response.statusText}`);
            }
        } catch (error) {
            console.error('Failed to save content:', error);
            alert(`Error saving content: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    const updateField = (section, field, value) => {
        setContent(prev => ({
            ...prev,
            [section]: { ...prev[section], [field]: value }
        }));
    };

    // Toggle spot in package
    // Toggle spot in dynamic package
    const toggleSpotInPackage = (packageIndex, spotId) => {
        const currentPackages = [...(content.journey.packages || [])];
        const currentPackage = currentPackages[packageIndex];

        if (currentPackage) {
            const currentSpots = currentPackage.spots || [];
            const newSpots = currentSpots.includes(spotId)
                ? currentSpots.filter(id => id !== spotId)
                : [...currentSpots, spotId];

            currentPackage.spots = newSpots;

            setContent(prev => ({
                ...prev,
                journey: {
                    ...prev.journey,
                    packages: currentPackages
                }
            }));
        }
    };

    const updateNestedField = (section, parent, field, value) => {
        setContent(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [parent]: { ...prev[section][parent], [field]: value }
            }
        }));
    };

    const updateArrayItem = (section, arrayName, id, field, value) => {
        const newItems = content[section][arrayName].map(item =>
            item.id === id ? { ...item, [field]: value } : item
        );
        setContent(prev => ({
            ...prev,
            [section]: { ...prev[section], [arrayName]: newItems }
        }));
    };

    const addArrayItem = (section, arrayName, newItem) => {
        setContent(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [arrayName]: [...(prev[section][arrayName] || []), { ...newItem, id: Date.now() }]
            }
        }));
    };

    const deleteArrayItem = (section, arrayName, id) => {
        if (!confirm('Delete this item?')) return;
        const newItems = content[section][arrayName].filter(item => item.id !== id);
        setContent(prev => ({
            ...prev,
            [section]: { ...prev[section], [arrayName]: newItems }
        }));
    };

    // Image upload handler
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('Image must be less than 5MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const imageUrl = event.target.result;

            if (uploadTarget) {
                const { section, field, arrayName, itemId, packageIndex, isStory, storyId } = uploadTarget;

                if (isStory && storyId) {
                    updateStoryField(storyId, 'image', imageUrl);
                } else if (section === 'journey' && packageIndex !== undefined) {
                    // Update dynamic package image
                    updatePackageField(packageIndex, field, imageUrl);
                } else if (arrayName && itemId) {
                    updateArrayItem(section, arrayName, itemId, field, imageUrl);
                } else if (section === 'ourStory') {
                    // Fix for nested structure of ourStory if needed, or flat
                    updateField('ourStory', field, imageUrl);
                } else {
                    updateField(section, field, imageUrl);
                }
                setUploadTarget(null);
            }
        };
        reader.readAsDataURL(file);
    };

    // PACKAGE MANAGEMENT
    const addPackage = () => {
        const newPackage = {
            id: Date.now(),
            title: 'New Package',
            desc: 'Description',
            image: '',
            image2: '',
            spots: []
        };
        const newPackages = [...(content.journey.packages || []), newPackage];
        setContent(prev => ({
            ...prev,
            journey: { ...prev.journey, packages: newPackages }
        }));
    };

    const deletePackage = (index) => {
        if (!confirm('Delete this package?')) return;
        const newPackages = content.journey.packages.filter((_, i) => i !== index);
        setContent(prev => ({
            ...prev,
            journey: { ...prev.journey, packages: newPackages }
        }));
    };

    const updatePackageField = (index, field, value) => {
        const newPackages = [...(content.journey.packages || [])];
        if (newPackages[index]) {
            newPackages[index] = { ...newPackages[index], [field]: value };
            setContent(prev => ({
                ...prev,
                journey: { ...prev.journey, packages: newPackages }
            }));
        }
    };

    const triggerImageUpload = (section, field, arrayName = null, itemId = null) => {
        setUploadTarget({ section, field, arrayName, itemId });
        fileInputRef.current?.click();
    };

    // --- STORY MANAGEMENT ---
    const handleAddStory = () => {
        const newStory = {
            id: 'temp-' + Date.now(),
            title: '',
            storyText: '',
            timeOfDay: '',
            spotId: '',
            image: '',
            isNew: true
        };
        setStoriesList([newStory, ...storiesList]);
    };

    const handleDeleteStory = async (id) => {
        if (!confirm('Delete this story?')) return;

        if (String(id).startsWith('temp-')) {
            setStoriesList(storiesList.filter(s => s.id !== id));
            return;
        }

        try {
            const response = await fetch(`${API_ENDPOINTS.STORIES}${id}/`, {
                method: 'DELETE'
            });
            if (response.ok) {
                setStoriesList(storiesList.filter(s => s.id !== id));
            } else {
                alert('Failed to delete story');
            }
        } catch (error) {
            console.error('Error deleting story:', error);
        }
    };

    const handleSaveStory = async (story) => {
        try {
            const formData = new FormData();
            formData.append('title', story.title);
            formData.append('story_text', story.storyText || story.story_text);
            formData.append('time_of_day', story.timeOfDay || story.time_of_day || '');
            if (story.specific_time) {
                formData.append('specific_time', story.specific_time);
            }

            const spotId = story.spotId || (typeof story.spot === 'object' ? story.spot?.id : story.spot);

            if (!spotId) {
                alert('Please select a spot');
                return;
            }
            formData.append('spot_id', spotId);

            // Image Handling
            if (story.image && story.image.startsWith('data:')) {
                // Convert Base64 to Blob
                const fetchRes = await fetch(story.image);
                const blob = await fetchRes.blob();
                formData.append('image', blob, 'story-image.jpg');
            }
            // If image is a URL (existing), we don't send it, letting backend keep current.
            // If image is empty string (deleted), we might want to send empty? 
            // backend blank=True allows empty. passing 'image': '' to formdata is usually empty string, likely handled as no file.
            else if (!story.image) {
                // If explicitly removed, we might need to send empty value?
                // For now, let's assume if it is removed, the user cleared it.
                // But update logic: if 'image' is not in data, DRF doesn't touch it?
                // If we want to clear it, we might need to send null?
                // DRF ImageField updates are tricky for partial updates. 
                // Let's assume for now we only support UPDATING with new image or KEEPING existing.
                // Ideally, if story.image is empty but previously had image, we should delete it.
                // But let's stick to "Upload new" or "Keep existing".
            }

            let method = 'POST';
            let url = API_ENDPOINTS.STORIES;

            if (!story.isNew && !String(story.id).startsWith('temp-')) {
                method = 'PATCH'; // Usage of PATCH for partial updates is better with FormData
                url = `${API_ENDPOINTS.STORIES}${story.id}/`;
            }

            const response = await fetch(url, {
                method: method,
                // headers: { 'Content-Type': 'multipart/form-data' }, // Browser sets boundary automatically!
                body: formData
            });

            if (response.ok) {
                const savedStory = await response.json();
                setStoriesList(storiesList.map(s => s.id === story.id ? savedStory : s));
                alert('Story saved successfully!');
            } else {
                const err = await response.json();
                alert('Failed to save story: ' + JSON.stringify(err));
            }
        } catch (error) {
            console.error('Error saving story:', error);
            alert('Error saving story');
        }
    };

    const updateStoryField = (id, field, value) => {
        setStoriesList(storiesList.map(s =>
            s.id === id ? { ...s, [field]: value } : s
        ));
    };

    const [siteSettings, setSiteSettings] = useState({
        is_maintenance_mode: false,
        maintenance_message: 'We are currently performing scheduled maintenance. Please check back soon.',
        header_content: {},
        footer_content: {}
    });

    // Fetch site settings
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const token = getToken();
                const response = await fetch(API_ENDPOINTS.SITE_SETTINGS, {
                    headers: {
                        'Authorization': token ? `Bearer ${token}` : '',
                        'Content-Type': 'application/json'
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    setSiteSettings(data);
                } else if (response.status === 401 || response.status === 403) {
                    console.warn('Unauthorized to fetch site settings');
                }
            } catch (error) {
                console.error('Failed to load site settings:', error);
            }
        };
        if (activeSection === 'settings') {
            fetchSettings();
        }
    }, [activeSection]);

    const sections = [
        { id: 'home', label: 'Home', icon: '🏠' },
        { id: 'services', label: 'Know Our Services', icon: '⚙️' },
        { id: 'journey', label: 'Your Journey', icon: '🗺️' },
        { id: 'designTrail', label: 'Design Your Trail', icon: '✏️' },
        { id: 'stories', label: 'Explore Stories', icon: '📚' },
        { id: 'ourStory', label: 'Our Story', icon: '📖' },
        { id: 'community', label: 'Community Journeys', icon: '👥' },
        { id: 'settings', label: 'Site Settings', icon: '⚙️' }
    ];

    const inputStyles = {
        width: '100%',
        padding: '12px 16px',
        borderRadius: '10px',
        border: '1px solid #e5e7eb',
        fontSize: '0.95rem',
        outline: 'none',
        background: '#f9fafb'
    };

    const labelStyles = {
        display: 'block',
        marginBottom: '8px',
        fontWeight: '500',
        color: '#374151',
        fontSize: '0.9rem'
    };

    const sectionTitleStyles = {
        margin: '0 0 1.5rem',
        color: '#111827',
        fontSize: '1.1rem'
    };

    const saveButtonStyles = {
        background: '#3b82f6',
        color: 'white',
        padding: '12px 24px',
        borderRadius: '10px',
        border: 'none',
        fontSize: '0.95rem',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.2s'
    };

    const cardStyles = {
        background: 'white',
        borderRadius: '16px',
        padding: '1.5rem',
        marginBottom: '1rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        border: '1px solid #f3f4f6'
    };

    // Image Upload Component
    const ImageUploader = ({ section, field, currentImage, label, arrayName = null, itemId = null }) => (
        <div>
            <label style={labelStyles}>{label}</label>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                {currentImage && (
                    <div style={{ position: 'relative' }}>
                        <img
                            src={currentImage}
                            alt="Preview"
                            style={{
                                width: '120px',
                                height: '80px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb'
                            }}
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/120x80?text=Error'; }}
                        />
                        <button
                            onClick={() => {
                                if (arrayName && itemId) {
                                    updateArrayItem(section, arrayName, itemId, field, '');
                                } else {
                                    updateField(section, field, '');
                                }
                            }}
                            style={{
                                position: 'absolute',
                                top: '-6px',
                                right: '-6px',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                border: 'none',
                                background: '#ef4444',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >×</button>
                    </div>
                )}
                <div
                    onClick={() => triggerImageUpload(section, field, arrayName, itemId)}
                    style={{
                        flex: 1,
                        border: '2px dashed #d1d5db',
                        borderRadius: '10px',
                        padding: '1.5rem',
                        textAlign: 'center',
                        cursor: 'pointer',
                        background: '#f9fafb',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#3b82f6';
                        e.currentTarget.style.background = '#eff6ff';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#d1d5db';
                        e.currentTarget.style.background = '#f9fafb';
                    }}
                >
                    <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>📤</div>
                    <div style={{ fontSize: '0.85rem', color: '#374151', fontWeight: '500' }}>
                        {currentImage ? 'Change Image' : 'Upload Image'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Click to browse</div>
                </div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
                <div>Loading content...</div>
            </div>
        );
    }

    return (
        <div>
            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageUpload}
            />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ margin: 0, color: '#111827', fontSize: '1.75rem', fontWeight: '700' }}>
                        Content Management
                    </h2>
                    <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
                        Manage all pages • Changes saved to database
                    </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {saving && (
                        <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                            Saving...
                        </div>
                    )}
                    {saved && (
                        <div style={{
                            background: '#10b981',
                            color: 'white',
                            padding: '8px 16px',
                            borderRadius: '8px',
                            fontWeight: '500',
                            fontSize: '0.9rem'
                        }}>
                            ✓ Saved to database
                        </div>
                    )}
                </div>
            </div>

            {/* Section Tabs */}
            <div style={{
                display: 'flex',
                gap: '0.5rem',
                marginBottom: '2rem',
                overflowX: 'auto',
                paddingBottom: '0.5rem',
                flexWrap: 'wrap',
                WebkitOverflowScrolling: 'touch'
            }}>
                {sections.map(section => (
                    <button
                        key={section.id}
                        onClick={() => setActiveSection(section.id)}
                        style={{
                            padding: '10px 16px',
                            borderRadius: '10px',
                            border: activeSection === section.id ? '2px solid #3b82f6' : '2px solid transparent',
                            background: activeSection === section.id ? '#eff6ff' : '#f9fafb',
                            color: activeSection === section.id ? '#3b82f6' : '#6b7280',
                            cursor: 'pointer',
                            fontWeight: activeSection === section.id ? '600' : '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.85rem',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.2s'
                        }}
                    >
                        <span>{section.icon}</span>
                        {section.label}
                    </button>
                ))}
            </div>

            {/* Content Sections */}
            <div style={{ display: 'grid', gap: '1.5rem' }}>

                {/* HOME */}
                {activeSection === 'home' && (
                    <>
                        <div style={cardStyles}>
                            <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>🎯 Hero Section</h3>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <div>
                                    <label style={labelStyles}>Hero Title</label>
                                    <input
                                        style={inputStyles}
                                        value={content.home.heroTitle}
                                        onChange={(e) => updateField('home', 'heroTitle', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Hero Subtitle</label>
                                    <input
                                        style={inputStyles}
                                        value={content.home.heroSubtitle}
                                        onChange={(e) => updateField('home', 'heroSubtitle', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Button Text</label>
                                    <input
                                        style={inputStyles}
                                        value={content.home.heroButtonText}
                                        onChange={(e) => updateField('home', 'heroButtonText', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Banner Description</label>
                                    <textarea
                                        style={{ ...inputStyles, minHeight: '80px', resize: 'vertical' }}
                                        value={content.home.bannerDescription}
                                        onChange={(e) => updateField('home', 'bannerDescription', e.target.value)}
                                    />
                                </div>
                                <ImageUploader
                                    section="home"
                                    field="bannerImage"
                                    currentImage={content.home.bannerImage}
                                    label="Banner Image"
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button className="btn-primary" onClick={saveSection} disabled={saving}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </>
                )}

                {/* SERVICES */}
                {activeSection === 'services' && (
                    <>
                        <div style={cardStyles}>
                            <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>📋 Section Header</h3>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <div>
                                    <label style={labelStyles}>Title</label>
                                    <input
                                        style={inputStyles}
                                        value={content.services.title}
                                        onChange={(e) => updateField('services', 'title', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Description</label>
                                    <textarea
                                        style={{ ...inputStyles, minHeight: '80px', resize: 'vertical' }}
                                        value={content.services.description}
                                        onChange={(e) => updateField('services', 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={cardStyles}>
                            <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>📞 Contact Info (for Connect buttons)</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                <div>
                                    <label style={labelStyles}>Phone</label>
                                    <input
                                        style={inputStyles}
                                        value={content.services.contact?.phone || ''}
                                        onChange={(e) => updateNestedField('services', 'contact', 'phone', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Email</label>
                                    <input
                                        style={inputStyles}
                                        value={content.services.contact?.email || ''}
                                        onChange={(e) => updateNestedField('services', 'contact', 'email', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Address</label>
                                    <input
                                        style={inputStyles}
                                        value={content.services.contact?.address || ''}
                                        onChange={(e) => updateNestedField('services', 'contact', 'address', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={cardStyles}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ margin: 0, color: '#111827', fontSize: '1.1rem' }}>⚡ Service Items</h3>
                                <button
                                    onClick={() => addArrayItem('services', 'items', { title: 'New Service', icon: '⭐', desc: 'Description' })}
                                    style={{
                                        background: '#3b82f6',
                                        color: 'white',
                                        border: 'none',
                                        padding: '8px 16px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '500'
                                    }}
                                >
                                    + Add
                                </button>
                            </div>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                {content.services.items?.map((item) => (
                                    <div key={item.id} style={{ background: '#f9fafb', borderRadius: '12px', padding: '1rem', border: '1px solid #e5e7eb' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem', gap: '8px' }}>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); saveSection(); }}
                                                disabled={saving}
                                                style={{
                                                    background: '#10b981', // Green for save
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '4px 12px',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.85rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}
                                            >
                                                {saving ? '...' : '💾 Save'}
                                            </button>
                                            <button
                                                onClick={() => deleteArrayItem('services', 'items', item.id)}
                                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.85rem' }}
                                            >
                                                🗑️ Delete
                                            </button>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '1rem' }}>
                                            <div>
                                                <label style={{ ...labelStyles, fontSize: '0.8rem' }}>Icon</label>
                                                <input
                                                    style={{ ...inputStyles, textAlign: 'center', fontSize: '1.5rem', padding: '8px' }}
                                                    value={item.icon}
                                                    onChange={(e) => updateArrayItem('services', 'items', item.id, 'icon', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ ...labelStyles, fontSize: '0.8rem' }}>Title</label>
                                                <input
                                                    style={inputStyles}
                                                    value={item.title}
                                                    onChange={(e) => updateArrayItem('services', 'items', item.id, 'title', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        <div style={{ marginTop: '0.75rem' }}>
                                            <label style={{ ...labelStyles, fontSize: '0.8rem' }}>Description</label>
                                            <input
                                                style={inputStyles}
                                                value={item.desc}
                                                onChange={(e) => updateArrayItem('services', 'items', item.id, 'desc', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button className="btn-primary" onClick={saveSection} disabled={saving}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </>
                )
                }

                {/* JOURNEY */}
                {
                    activeSection === 'journey' && (
                        <>
                            <div style={cardStyles}>
                                <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>🛤️ Timeline Content</h3>
                                <div style={{ display: 'grid', gap: '1rem' }}>
                                    <div>
                                        <label style={labelStyles}>Section Title</label>
                                        <input
                                            style={inputStyles}
                                            value={content.journey.timelineTitle || ''}
                                            onChange={(e) => updateField('journey', 'timelineTitle', e.target.value)}
                                            placeholder="e.g. Curate Your Journey"
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyles}>Subtitle</label>
                                        <textarea
                                            style={{ ...inputStyles, minHeight: '80px', resize: 'vertical' }}
                                            value={content.journey.timelineDescription || ''}
                                            onChange={(e) => updateField('journey', 'timelineDescription', e.target.value)}
                                            placeholder="e.g. Mark your milestones. Watch the path unfold."
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={cardStyles}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <h3 style={{ margin: 0, color: '#111827', fontSize: '1.1rem' }}>🎒 Journey Packages</h3>
                                    <button
                                        onClick={addPackage}
                                        style={{
                                            background: '#3b82f6',
                                            color: 'white',
                                            border: 'none',
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: '500'
                                        }}
                                    >
                                        + Add Package
                                    </button>
                                </div>

                                <div style={{ display: 'grid', gap: '2rem' }}>
                                    {content.journey.packages?.map((pkg, index) => (
                                        <div key={pkg.id || index} style={{ background: '#f9fafb', borderRadius: '16px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                                <h4 style={{ margin: 0, color: '#4b5563', fontSize: '1rem' }}>Package #{index + 1}</h4>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); saveSection(); }}
                                                        disabled={saving}
                                                        style={{
                                                            background: '#10b981', // Green for save
                                                            color: 'white',
                                                            border: 'none',
                                                            padding: '4px 12px',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            fontSize: '0.85rem',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '4px'
                                                        }}
                                                    >
                                                        {saving ? '...' : '💾 Save'}
                                                    </button>
                                                    <button
                                                        onClick={() => deletePackage(index)}
                                                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.85rem' }}
                                                    >
                                                        🗑️ Delete
                                                    </button>
                                                </div>
                                            </div>

                                            <div style={{ marginBottom: '1.5rem' }}>
                                                <label style={labelStyles}>Package Name</label>
                                                <input
                                                    style={inputStyles}
                                                    value={pkg.title}
                                                    onChange={(e) => updatePackageField(index, 'title', e.target.value)}
                                                    placeholder="e.g. Misty Beginnings"
                                                />
                                            </div>

                                            <div>
                                                <label style={{ ...labelStyles, marginBottom: '12px' }}>Select Spots for Trail</label>
                                                <div style={{
                                                    display: 'grid',
                                                    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                                                    gap: '12px',
                                                    maxHeight: '400px',
                                                    overflowY: 'auto',
                                                    padding: '4px'
                                                }}>
                                                    {loadingSpots ? (
                                                        <div style={{ color: '#6b7280', fontStyle: 'italic' }}>Loading spots...</div>
                                                    ) : availableSpots.map(spot => {
                                                        const isSelected = (pkg.spots || []).includes(spot.id);
                                                        return (
                                                            <div
                                                                key={spot.id}
                                                                onClick={() => toggleSpotInPackage(index, spot.id)}
                                                                style={{
                                                                    position: 'relative',
                                                                    borderRadius: '12px',
                                                                    overflow: 'hidden',
                                                                    cursor: 'pointer',
                                                                    border: isSelected ? '3px solid #3b82f6' : '1px solid #e5e7eb',
                                                                    opacity: isSelected ? 1 : 0.7,
                                                                    transition: 'all 0.2s',
                                                                    height: '120px'
                                                                }}
                                                            >
                                                                <img
                                                                    src={getSpotImageUrl(spot, '/frames/1.png')}
                                                                    alt={spot.name}
                                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                                    onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }}
                                                                />
                                                                <div style={{
                                                                    position: 'absolute',
                                                                    bottom: 0,
                                                                    left: 0,
                                                                    right: 0,
                                                                    background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                                                                    padding: '8px',
                                                                    color: 'white',
                                                                    fontSize: '0.8rem',
                                                                    fontWeight: '600'
                                                                }}>
                                                                    {spot.name}
                                                                </div>
                                                                {isSelected && (
                                                                    <div style={{
                                                                        position: 'absolute',
                                                                        top: '8px',
                                                                        right: '8px',
                                                                        background: '#3b82f6',
                                                                        color: 'white',
                                                                        borderRadius: '50%',
                                                                        width: '24px',
                                                                        height: '24px',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        fontSize: '0.8rem',
                                                                        fontWeight: 'bold'
                                                                    }}>
                                                                        ✓
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                <p style={{ marginTop: '8px', fontSize: '0.85rem', color: '#6b7280' }}>
                                                    {pkg.spots?.length || 0} spots selected. Click on spots to add/remove them from this trail.
                                                </p>
                                            </div>
                                        </div>
                                    ))}

                                    {(!content.journey.packages || content.journey.packages.length === 0) && (
                                        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280', background: '#f9fafb', borderRadius: '16px' }}>
                                            No packages yet. Create one to start building trails.
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button className="btn-primary" onClick={saveSection} disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </>
                    )
                }

                {/* DESIGN TRAIL */}
                {
                    activeSection === 'designTrail' && (
                        <>
                            <div style={cardStyles}>
                                <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>✏️ Design Your Trail Page</h3>
                                <div style={{ display: 'grid', gap: '1rem' }}>
                                    <div>
                                        <label style={labelStyles}>Page Title</label>
                                        <input
                                            style={inputStyles}
                                            value={content.designTrail.title}
                                            onChange={(e) => updateField('designTrail', 'title', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyles}>Description</label>
                                        <textarea
                                            style={{ ...inputStyles, minHeight: '80px', resize: 'vertical' }}
                                            value={content.designTrail.description}
                                            onChange={(e) => updateField('designTrail', 'description', e.target.value)}
                                        />
                                    </div>
                                    <ImageUploader
                                        section="designTrail"
                                        field="headerImage"
                                        currentImage={content.designTrail.headerImage}
                                        label="Header Image"
                                    />
                                </div>
                            </div>

                            <div style={cardStyles}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <h3 style={{ margin: 0, color: '#111827', fontSize: '1.1rem' }}>🎯 Features</h3>
                                    <button
                                        onClick={() => addArrayItem('designTrail', 'features', { title: 'New Feature', desc: 'Description', icon: '✨' })}
                                        style={{
                                            background: '#3b82f6',
                                            color: 'white',
                                            border: 'none',
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: '500'
                                        }}
                                    >
                                        + Add
                                    </button>
                                </div>
                                <div style={{ display: 'grid', gap: '1rem' }}>
                                    {content.designTrail.features?.map((item) => (
                                        <div key={item.id} style={{ background: '#f9fafb', borderRadius: '12px', padding: '1rem', border: '1px solid #e5e7eb' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
                                                <button
                                                    onClick={() => deleteArrayItem('designTrail', 'features', item.id)}
                                                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.85rem' }}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '1rem' }}>
                                                <div>
                                                    <label style={{ ...labelStyles, fontSize: '0.8rem' }}>Icon</label>
                                                    <input
                                                        style={{ ...inputStyles, textAlign: 'center', fontSize: '1.5rem', padding: '8px' }}
                                                        value={item.icon}
                                                        onChange={(e) => updateArrayItem('designTrail', 'features', item.id, 'icon', e.target.value)}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ ...labelStyles, fontSize: '0.8rem' }}>Title</label>
                                                    <input
                                                        style={inputStyles}
                                                        value={item.title}
                                                        onChange={(e) => updateArrayItem('designTrail', 'features', item.id, 'title', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                            <div style={{ marginTop: '0.75rem' }}>
                                                <label style={{ ...labelStyles, fontSize: '0.8rem' }}>Description</label>
                                                <input
                                                    style={inputStyles}
                                                    value={item.desc}
                                                    onChange={(e) => updateArrayItem('designTrail', 'features', item.id, 'desc', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button className="btn-primary" onClick={saveSection} disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </>
                    )
                }

                {/* STORIES */}
                {activeSection === 'stories' && (
                    <>
                        <div style={cardStyles}>
                            <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>Header Content</h3>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <div>
                                    <label style={labelStyles}>Title</label>
                                    <input
                                        style={inputStyles}
                                        value={content.stories.title}
                                        onChange={(e) => updateField('stories', 'title', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Description</label>
                                    <textarea
                                        style={{ ...inputStyles, minHeight: '80px', resize: 'vertical' }}
                                        value={content.stories.description}
                                        onChange={(e) => updateField('stories', 'description', e.target.value)}
                                    />
                                </div>
                                <ImageUploader
                                    section="stories"
                                    field="headerImage"
                                    currentImage={content.stories.headerImage}
                                    label="Header Image"
                                />
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                    <button className="btn-primary" onClick={saveSection} disabled={saving}>
                                        Save Header Info
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* MANAGE STORIES */}
                        <div style={{ marginTop: '2rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 style={{ margin: 0, color: '#111827', fontSize: '1.25rem' }}>Individual Stories</h3>
                                <button
                                    onClick={handleAddStory}
                                    style={{
                                        background: '#3b82f6',
                                        color: 'white',
                                        border: 'none',
                                        padding: '10px 20px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '600'
                                    }}
                                >
                                    + Add New Story
                                </button>
                            </div>

                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                {storiesList.map((story) => (
                                    <div key={story.id} style={cardStyles}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                <div>
                                                    <label style={labelStyles}>Story Title</label>
                                                    <input
                                                        style={inputStyles}
                                                        value={story.title}
                                                        onChange={(e) => updateStoryField(story.id, 'title', e.target.value)}
                                                        placeholder="e.g., The Secret Waterfall"
                                                    />
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                                                    <div>
                                                        <label style={labelStyles}>Related Spot</label>
                                                        <select
                                                            style={inputStyles}
                                                            value={typeof story.spot === 'object' ? story.spot?.id : story.spotId || story.spot || ''}
                                                            onChange={(e) => updateStoryField(story.id, 'spotId', e.target.value)}
                                                        >
                                                            <option value="">Select a Spot</option>
                                                            {availableSpots.map(spot => (
                                                                <option key={spot.id} value={spot.id}>{spot.name}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label style={labelStyles}>Time of Day</label>
                                                        <select
                                                            style={inputStyles}
                                                            value={story.time_of_day || story.timeOfDay || ''}
                                                            onChange={(e) => updateStoryField(story.id, 'time_of_day', e.target.value)}
                                                        >
                                                            <option value="">Select Time</option>
                                                            <option value="Sunrise">Sunrise</option>
                                                            <option value="Morning">Morning</option>
                                                            <option value="Afternoon">Afternoon</option>
                                                            <option value="Evening">Evening</option>
                                                            <option value="Sunset">Sunset</option>
                                                            <option value="Night">Night</option>
                                                            <option value="Midnight">Midnight</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label style={labelStyles}>Specific Time</label>
                                                        <div
                                                            style={{ ...inputStyles, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                                                            onClick={(e) => {
                                                                const rect = e.currentTarget.getBoundingClientRect();
                                                                setShowTimePicker({
                                                                    show: true,
                                                                    storyId: story.id,
                                                                    position: { x: rect.left, y: rect.bottom + window.scrollY }
                                                                });
                                                            }}
                                                        >
                                                            <span>{story.specific_time || '--:--'}</span>
                                                            <span>🕒</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label style={labelStyles}>Story Text</label>
                                                    <textarea
                                                        style={{ ...inputStyles, minHeight: '120px' }}
                                                        value={story.story_text || story.storyText || ''}
                                                        onChange={(e) => updateStoryField(story.id, 'story_text', e.target.value)}
                                                        placeholder="Write the story here..."
                                                    />
                                                </div>
                                            </div>

                                            {/* Image & Actions */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                <div>
                                                    <label style={labelStyles}>Story Image</label>
                                                    <div style={{ position: 'relative' }}>
                                                        {(story.image) ? (
                                                            <>
                                                                <img
                                                                    src={story.image?.startsWith('http') || story.image?.startsWith('data:') ? story.image : `${API_BASE_URL}${story.image}`}
                                                                    alt="Story"
                                                                    onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }}
                                                                    style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '8px' }}
                                                                />
                                                                <button
                                                                    onClick={() => updateStoryField(story.id, 'image', '')}
                                                                    style={{
                                                                        position: 'absolute', top: 5, right: 5,
                                                                        background: 'rgba(0,0,0,0.6)', color: 'white',
                                                                        border: 'none', borderRadius: '50%',
                                                                        width: '24px', height: '24px', cursor: 'pointer'
                                                                    }}
                                                                >×</button>
                                                            </>
                                                        ) : (
                                                            <div
                                                                onClick={() => {
                                                                    setUploadTarget({ isStory: true, storyId: story.id });
                                                                    fileInputRef.current?.click();
                                                                }}
                                                                style={{
                                                                    width: '100%', height: '180px',
                                                                    border: '2px dashed #d1d5db', borderRadius: '8px',
                                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                    cursor: 'pointer', background: '#f9fafb'
                                                                }}
                                                            >
                                                                Upload Image
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                                                    <button
                                                        onClick={() => handleSaveStory(story)}
                                                        style={{
                                                            flex: 1, padding: '10px',
                                                            background: '#10b981', color: 'white',
                                                            border: 'none', borderRadius: '8px',
                                                            cursor: 'pointer', fontWeight: '500'
                                                        }}
                                                    >
                                                        Save Story
                                                    </button>
                                                    <button
                                                        className="btn-danger"
                                                        onClick={() => handleDeleteStory(story.id)}
                                                        style={{ width: '100%', background: '#fee2e2', color: '#ef4444', padding: '10px' }}
                                                    >
                                                        Delete Story
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {storiesList.length === 0 && (
                                    <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280', background: '#f9fafb', borderRadius: '12px' }}>
                                        No stories yet. Click "Add New Story" to create one.
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {/* OUR STORY */}
                {
                    activeSection === 'ourStory' && (
                        <>
                            <div style={cardStyles}>
                                <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>📖 Our Story Page</h3>
                                <div style={{ display: 'grid', gap: '1rem' }}>
                                    <div>
                                        <label style={labelStyles}>Title</label>
                                        <input
                                            style={inputStyles}
                                            value={content.ourStory.title}
                                            onChange={(e) => updateField('ourStory', 'title', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyles}>Subtitle</label>
                                        <input
                                            style={inputStyles}
                                            value={content.ourStory.subtitle}
                                            onChange={(e) => updateField('ourStory', 'subtitle', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyles}>Main Story Text</label>
                                        <textarea
                                            style={{ ...inputStyles, minHeight: '150px', resize: 'vertical' }}
                                            value={content.ourStory.mainText}
                                            onChange={(e) => updateField('ourStory', 'mainText', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={cardStyles}>
                                <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>🎯 Mission Section</h3>
                                <div style={{ display: 'grid', gap: '1rem' }}>
                                    <div>
                                        <label style={labelStyles}>Mission Title</label>
                                        <input
                                            style={inputStyles}
                                            value={content.ourStory.missionTitle}
                                            onChange={(e) => updateField('ourStory', 'missionTitle', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyles}>Mission Text</label>
                                        <textarea
                                            style={{ ...inputStyles, minHeight: '100px', resize: 'vertical' }}
                                            value={content.ourStory.missionText}
                                            onChange={(e) => updateField('ourStory', 'missionText', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={cardStyles}>
                                <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>🖼️ Images</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                                    <ImageUploader
                                        section="ourStory"
                                        field="founderImage"
                                        currentImage={content.ourStory.founderImage}
                                        label="Founder Image"
                                    />
                                    <ImageUploader
                                        section="ourStory"
                                        field="teamImage"
                                        currentImage={content.ourStory.teamImage}
                                        label="Team Image"
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button className="btn-primary" onClick={saveSection} disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </>
                    )
                }

                {/* SITE SETTINGS */}
                {activeSection === 'settings' && (
                    <>
                        <div style={cardStyles}>
                            <h3 style={sectionTitleStyles}>🔧 Site Maintenance</h3>
                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                <div>
                                    <label style={labelStyles}>
                                        <input
                                            type="checkbox"
                                            checked={siteSettings.is_maintenance_mode || false}
                                            onChange={(e) => setSiteSettings({ ...siteSettings, is_maintenance_mode: e.target.checked })}
                                            style={{ marginRight: '8px', width: '18px', height: '18px' }}
                                        />
                                        Enable Maintenance Mode
                                    </label>
                                    <p style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.5rem', marginLeft: '26px' }}>
                                        When enabled, users will see a maintenance message instead of the site content.
                                    </p>
                                </div>
                                <div>
                                    <label style={labelStyles}>Maintenance Message</label>
                                    <textarea
                                        value={siteSettings.maintenance_message || ''}
                                        onChange={(e) => setSiteSettings({ ...siteSettings, maintenance_message: e.target.value })}
                                        placeholder="Enter maintenance message..."
                                        rows={4}
                                        style={inputStyles}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={cardStyles}>
                            <h3 style={sectionTitleStyles}>📄 Header Content</h3>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <div>
                                    <label style={labelStyles}>Logo URL</label>
                                    <input
                                        type="text"
                                        value={siteSettings.header_content?.logo || ''}
                                        onChange={(e) => setSiteSettings({
                                            ...siteSettings,
                                            header_content: {
                                                ...(siteSettings.header_content || {}),
                                                logo: e.target.value
                                            }
                                        })}
                                        placeholder="https://example.com/logo.png"
                                        style={inputStyles}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Site Name/Title</label>
                                    <input
                                        type="text"
                                        value={siteSettings.header_content?.site_name || ''}
                                        onChange={(e) => setSiteSettings({
                                            ...siteSettings,
                                            header_content: {
                                                ...(siteSettings.header_content || {}),
                                                site_name: e.target.value
                                            }
                                        })}
                                        placeholder="munnar.me"
                                        style={inputStyles}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Navigation Links (one per line, format: Label|URL)</label>
                                    <textarea
                                        value={(siteSettings.header_content?.links || []).map(link => 
                                            typeof link === 'string' ? link : `${link.label || ''}|${link.url || ''}`
                                        ).join('\n')}
                                        onChange={(e) => {
                                            const links = e.target.value.split('\n').filter(l => l.trim()).map(line => {
                                                const [label, url] = line.split('|').map(s => s.trim());
                                                return { label: label || '', url: url || '' };
                                            });
                                            setSiteSettings({
                                                ...siteSettings,
                                                header_content: {
                                                    ...(siteSettings.header_content || {}),
                                                    links: links
                                                }
                                            });
                                        }}
                                        placeholder="Home|/\nAbout|/about\nContact|/contact"
                                        rows={6}
                                        style={inputStyles}
                                    />
                                    <p style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.5rem' }}>
                                        Format: Label|URL (one per line)
                                    </p>
                                </div>
                                <div>
                                    <label style={labelStyles}>Additional Header Text</label>
                                    <textarea
                                        value={siteSettings.header_content?.text || ''}
                                        onChange={(e) => setSiteSettings({
                                            ...siteSettings,
                                            header_content: {
                                                ...(siteSettings.header_content || {}),
                                                text: e.target.value
                                            }
                                        })}
                                        placeholder="Optional header text or tagline"
                                        rows={3}
                                        style={inputStyles}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={cardStyles}>
                            <h3 style={sectionTitleStyles}>📄 Footer Content</h3>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <div>
                                    <label style={labelStyles}>Copyright Text</label>
                                    <input
                                        type="text"
                                        value={siteSettings.footer_content?.copyright || ''}
                                        onChange={(e) => setSiteSettings({
                                            ...siteSettings,
                                            footer_content: {
                                                ...(siteSettings.footer_content || {}),
                                                copyright: e.target.value
                                            }
                                        })}
                                        placeholder="© 2024 munnar.me. All rights reserved."
                                        style={inputStyles}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Footer Description</label>
                                    <textarea
                                        value={siteSettings.footer_content?.description || ''}
                                        onChange={(e) => setSiteSettings({
                                            ...siteSettings,
                                            footer_content: {
                                                ...(siteSettings.footer_content || {}),
                                                description: e.target.value
                                            }
                                        })}
                                        placeholder="Footer description or tagline"
                                        rows={3}
                                        style={inputStyles}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Footer Links (one per line, format: Label|URL)</label>
                                    <textarea
                                        value={(siteSettings.footer_content?.links || []).map(link => 
                                            typeof link === 'string' ? link : `${link.label || ''}|${link.url || ''}`
                                        ).join('\n')}
                                        onChange={(e) => {
                                            const links = e.target.value.split('\n').filter(l => l.trim()).map(line => {
                                                const [label, url] = line.split('|').map(s => s.trim());
                                                return { label: label || '', url: url || '' };
                                            });
                                            setSiteSettings({
                                                ...siteSettings,
                                                footer_content: {
                                                    ...(siteSettings.footer_content || {}),
                                                    links: links
                                                }
                                            });
                                        }}
                                        placeholder="Privacy Policy|/privacy\nTerms|/terms\nContact|/contact"
                                        rows={6}
                                        style={inputStyles}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyles}>Social Media Links</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div>
                                            <label style={{ ...labelStyles, fontSize: '0.85rem' }}>Facebook URL</label>
                                            <input
                                                type="text"
                                                value={siteSettings.footer_content?.social?.facebook || ''}
                                                onChange={(e) => setSiteSettings({
                                                    ...siteSettings,
                                                    footer_content: {
                                                        ...(siteSettings.footer_content || {}),
                                                        social: {
                                                            ...(siteSettings.footer_content?.social || {}),
                                                            facebook: e.target.value
                                                        }
                                                    }
                                                })}
                                                placeholder="https://facebook.com/..."
                                                style={inputStyles}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ ...labelStyles, fontSize: '0.85rem' }}>Instagram URL</label>
                                            <input
                                                type="text"
                                                value={siteSettings.footer_content?.social?.instagram || ''}
                                                onChange={(e) => setSiteSettings({
                                                    ...siteSettings,
                                                    footer_content: {
                                                        ...(siteSettings.footer_content || {}),
                                                        social: {
                                                            ...(siteSettings.footer_content?.social || {}),
                                                            instagram: e.target.value
                                                        }
                                                    }
                                                })}
                                                placeholder="https://instagram.com/..."
                                                style={inputStyles}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ ...labelStyles, fontSize: '0.85rem' }}>Twitter/X URL</label>
                                            <input
                                                type="text"
                                                value={siteSettings.footer_content?.social?.twitter || ''}
                                                onChange={(e) => setSiteSettings({
                                                    ...siteSettings,
                                                    footer_content: {
                                                        ...(siteSettings.footer_content || {}),
                                                        social: {
                                                            ...(siteSettings.footer_content?.social || {}),
                                                            twitter: e.target.value
                                                        }
                                                    }
                                                })}
                                                placeholder="https://twitter.com/..."
                                                style={inputStyles}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ ...labelStyles, fontSize: '0.85rem' }}>YouTube URL</label>
                                            <input
                                                type="text"
                                                value={siteSettings.footer_content?.social?.youtube || ''}
                                                onChange={(e) => setSiteSettings({
                                                    ...siteSettings,
                                                    footer_content: {
                                                        ...(siteSettings.footer_content || {}),
                                                        social: {
                                                            ...(siteSettings.footer_content?.social || {}),
                                                            youtube: e.target.value
                                                        }
                                                    }
                                                })}
                                                placeholder="https://youtube.com/..."
                                                style={inputStyles}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label style={labelStyles}>Contact Information</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div>
                                            <label style={{ ...labelStyles, fontSize: '0.85rem' }}>Email</label>
                                            <input
                                                type="email"
                                                value={siteSettings.footer_content?.contact?.email || ''}
                                                onChange={(e) => setSiteSettings({
                                                    ...siteSettings,
                                                    footer_content: {
                                                        ...(siteSettings.footer_content || {}),
                                                        contact: {
                                                            ...(siteSettings.footer_content?.contact || {}),
                                                            email: e.target.value
                                                        }
                                                    }
                                                })}
                                                placeholder="contact@munnar.me"
                                                style={inputStyles}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ ...labelStyles, fontSize: '0.85rem' }}>Phone</label>
                                            <input
                                                type="text"
                                                value={siteSettings.footer_content?.contact?.phone || ''}
                                                onChange={(e) => setSiteSettings({
                                                    ...siteSettings,
                                                    footer_content: {
                                                        ...(siteSettings.footer_content || {}),
                                                        contact: {
                                                            ...(siteSettings.footer_content?.contact || {}),
                                                            phone: e.target.value
                                                        }
                                                    }
                                                })}
                                                placeholder="+91 9876543210"
                                                style={inputStyles}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                            <button
                                onClick={async () => {
                                    setSaving(true);
                                    try {
                                        const token = getToken();
                                        
                                        const response = await fetch(API_ENDPOINTS.SITE_SETTINGS, {
                                            method: 'POST',
                                            headers: {
                                                'Content-Type': 'application/json',
                                                'Authorization': token ? `Bearer ${token}` : ''
                                            },
                                            body: JSON.stringify(siteSettings)
                                        });
                                        if (response.ok) {
                                            const savedData = await response.json();
                                            setSiteSettings(savedData);
                                            setSaved(true);
                                            setTimeout(() => setSaved(false), 3000);
                                            alert('Site settings saved successfully!');
                                        } else {
                                            const errorData = await response.json().catch(() => ({}));
                                            if (response.status === 401) {
                                                alert('Session expired. Please log out and log in again as admin@munnar.me with password admin123');
                                            } else {
                                                alert(`Failed to save: ${errorData.detail || errorData.error || 'Unknown error'}`);
                                            }
                                        }
                                    } catch (error) {
                                        console.error('Failed to save site settings:', error);
                                        alert('Failed to save site settings. Please check your connection.');
                                    } finally {
                                        setSaving(false);
                                    }
                                }}
                                disabled={saving}
                                style={saveButtonStyles}
                            >
                                {saving ? 'Saving...' : '💾 Save Site Settings'}
                            </button>
                        </div>
                    </>
                )}

                {/* COMMUNITY */}
                {
                    activeSection === 'community' && (
                        <>
                            <div style={cardStyles}>
                                <h3 style={{ margin: '0 0 1.5rem', color: '#111827', fontSize: '1.1rem' }}>👥 Community Journeys Page</h3>
                                <div style={{ display: 'grid', gap: '1rem' }}>
                                    <div>
                                        <label style={labelStyles}>Page Title</label>
                                        <input
                                            style={inputStyles}
                                            value={content.community.title}
                                            onChange={(e) => updateField('community', 'title', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyles}>Description</label>
                                        <textarea
                                            style={{ ...inputStyles, minHeight: '80px', resize: 'vertical' }}
                                            value={content.community.description}
                                            onChange={(e) => updateField('community', 'description', e.target.value)}
                                        />
                                    </div>
                                    <ImageUploader
                                        section="community"
                                        field="headerImage"
                                        currentImage={content.community.headerImage}
                                        label="Header Image"
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button className="btn-primary" onClick={saveSection} disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>

                            {/* Reviews Management Section */}
                            <div style={{ ...cardStyles, marginTop: '2rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                                    <h3 style={{ margin: 0, color: '#111827', fontSize: '1.1rem' }}>💬 Submitted Reviews</h3>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        <button
                                            onClick={fetchReviews}
                                            disabled={loadingReviews}
                                            style={{
                                                background: '#6b7280',
                                                color: 'white',
                                                padding: '8px 16px',
                                                borderRadius: '8px',
                                                border: 'none',
                                                fontSize: '0.9rem',
                                                fontWeight: '500',
                                                cursor: loadingReviews ? 'not-allowed' : 'pointer',
                                                opacity: loadingReviews ? 0.6 : 1
                                            }}
                                        >
                                            {loadingReviews ? 'Loading...' : '🔄 Refresh'}
                                        </button>
                                        <a
                                            href="http://localhost:8000/admin/api/review/"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                background: '#3b82f6',
                                                color: 'white',
                                                padding: '8px 16px',
                                                borderRadius: '8px',
                                                textDecoration: 'none',
                                                fontSize: '0.9rem',
                                                fontWeight: '500'
                                            }}
                                        >
                                            Manage in Django Admin →
                                        </a>
                                    </div>
                                </div>

                                {loadingReviews ? (
                                    <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>Loading reviews...</div>
                                ) : reviewsList.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280', background: '#f9fafb', borderRadius: '12px' }}>
                                        No reviews submitted yet.
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gap: '1rem', maxHeight: '600px', overflowY: 'auto', padding: '4px' }}>
                                        {reviewsList.map((review) => (
                                            <div
                                                key={review.id}
                                                style={{
                                                    background: '#f9fafb',
                                                    borderRadius: '12px',
                                                    padding: '1rem',
                                                    border: '1px solid #e5e7eb',
                                                    display: 'grid',
                                                    gridTemplateColumns: window.innerWidth <= 768 ? '1fr' : 'auto 1fr auto',
                                                    gap: '1rem',
                                                    alignItems: 'start'
                                                }}
                                            >
                                                {/* Status Badge */}
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
                                                    <div
                                                        style={{
                                                            padding: '6px 12px',
                                                            borderRadius: '12px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: '600',
                                                            textTransform: 'uppercase',
                                                            background:
                                                                review.status === 'approved' ? 'rgba(34, 197, 94, 0.2)' :
                                                                review.status === 'rejected' ? 'rgba(239, 68, 68, 0.2)' :
                                                                'rgba(251, 191, 36, 0.2)',
                                                            color:
                                                                review.status === 'approved' ? '#16a34a' :
                                                                review.status === 'rejected' ? '#dc2626' :
                                                                '#d97706'
                                                        }}
                                                    >
                                                        {review.status || 'pending'}
                                                    </div>
                                                    <div style={{ fontSize: '1.2rem', color: '#fbbf24' }}>
                                                        {'⭐'.repeat(review.rating || 5)}
                                                    </div>
                                                </div>

                                                {/* Review Content */}
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                                        <div
                                                            style={{
                                                                width: '40px',
                                                                height: '40px',
                                                                borderRadius: '50%',
                                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: 'white',
                                                                fontWeight: 'bold',
                                                                fontSize: '0.9rem'
                                                            }}
                                                        >
                                                            {review.reviewer_name?.[0]?.toUpperCase() || 'R'}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: '600', color: '#111827', fontSize: '0.95rem' }}>
                                                                {review.reviewer_name || 'Anonymous'}
                                                            </div>
                                                            {review.tour_type && (
                                                                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                                                    {review.tour_type}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <p style={{ margin: '0.5rem 0', color: '#374151', fontSize: '0.9rem', lineHeight: '1.5' }}>
                                                        "{review.detail}"
                                                    </p>
                                                    {review.verdict && (
                                                        <div style={{ marginTop: '0.5rem' }}>
                                                            <span style={{
                                                                background: 'rgba(34, 197, 94, 0.2)',
                                                                color: '#16a34a',
                                                                padding: '4px 10px',
                                                                borderRadius: '8px',
                                                                fontSize: '0.75rem',
                                                                fontWeight: '600'
                                                            }}>
                                                                {review.verdict}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {review.created_at && (
                                                        <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                                                            Submitted: {new Date(review.created_at).toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Actions */}
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '100px', width: window.innerWidth <= 768 ? '100%' : 'auto' }}>
                                                    {review.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleReviewAction(review.id, 'approve')}
                                                                disabled={updatingReview === review.id}
                                                                style={{
                                                                    background: '#10b981',
                                                                    color: 'white',
                                                                    padding: '8px 12px',
                                                                    borderRadius: '6px',
                                                                    border: 'none',
                                                                    fontSize: '0.8rem',
                                                                    fontWeight: '500',
                                                                    cursor: updatingReview === review.id ? 'not-allowed' : 'pointer',
                                                                    opacity: updatingReview === review.id ? 0.6 : 1,
                                                                    transition: 'all 0.2s',
                                                                    width: '100%'
                                                                }}
                                                            >
                                                                {updatingReview === review.id ? '...' : '✓ Approve'}
                                                            </button>
                                                            <button
                                                                onClick={() => handleReviewAction(review.id, 'reject')}
                                                                disabled={updatingReview === review.id}
                                                                style={{
                                                                    background: '#ef4444',
                                                                    color: 'white',
                                                                    padding: '8px 12px',
                                                                    borderRadius: '6px',
                                                                    border: 'none',
                                                                    fontSize: '0.8rem',
                                                                    fontWeight: '500',
                                                                    cursor: updatingReview === review.id ? 'not-allowed' : 'pointer',
                                                                    opacity: updatingReview === review.id ? 0.6 : 1,
                                                                    transition: 'all 0.2s',
                                                                    width: '100%'
                                                                }}
                                                            >
                                                                {updatingReview === review.id ? '...' : '✗ Reject'}
                                                            </button>
                                                        </>
                                                    )}
                                                    {(review.status === 'approved' || review.status === 'rejected') && (
                                                        <div style={{
                                                            padding: '8px 12px',
                                                            borderRadius: '6px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: '600',
                                                            textAlign: 'center',
                                                            background: review.status === 'approved' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                            color: review.status === 'approved' ? '#16a34a' : '#dc2626',
                                                            width: '100%'
                                                        }}>
                                                            {review.status === 'approved' ? '✓ Approved' : '✗ Rejected'}
                                                        </div>
                                                    )}
                                                    <a
                                                        href={`http://localhost:8000/admin/api/review/${review.id}/change/`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={{
                                                            background: '#3b82f6',
                                                            color: 'white',
                                                            padding: '6px 12px',
                                                            borderRadius: '6px',
                                                            textDecoration: 'none',
                                                            fontSize: '0.75rem',
                                                            textAlign: 'center',
                                                            fontWeight: '500',
                                                            marginTop: '0.25rem',
                                                            display: 'block'
                                                        }}
                                                    >
                                                        Edit Details
                                                    </a>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )
                }
                {/* Time Picker Modal */}
                <AnimatePresence>
                    {showTimePicker.show && (
                        <TimePicker
                            value={storiesList.find(s => s.id === showTimePicker.storyId)?.specific_time || ''}
                            onChange={(time) => updateStoryField(showTimePicker.storyId, 'specific_time', time)}
                            onClose={() => setShowTimePicker({ show: false, storyId: null, position: { x: 0, y: 0 } })}
                            position={showTimePicker.position}
                        />
                    )}
                </AnimatePresence>
            </div >
        </div>
    );
};

export default ContentManagement;
