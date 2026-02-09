import React, { useState, useEffect } from 'react'; // Add useEffect
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom'; // Add useLocation, useNavigate
import confetti from 'canvas-confetti';
import { API_ENDPOINTS } from '../config/api';
import { getSpotImageUrl } from '../utils/imageUtils';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/AuthModal';
import DeleteWidget from '../components/DeleteWidget';

const GalleryPage = () => {
    const [selectedTrail, setSelectedTrail] = useState(0);
    const [visitedSpots, setVisitedSpots] = useState([]);
    const [hoveredSpot, setHoveredSpot] = useState(null);
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [completionModalOpen, setCompletionModalOpen] = useState(false);
    const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
    const [pageContent, setPageContent] = useState({
        title: 'Curate Your Journey',
        description: 'Mark your milestones. Watch the path unfold.'
    });

    const navigate = useNavigate();
    const { user, deleteJourney, refreshUserJourneys } = useAuth();

    // Refresh journeys on mount to ensure sync with DB
    useEffect(() => {
        if (user?.id) {
            refreshUserJourneys(user.id);
        }
    }, [user?.id]);

    // Trail Data Configuration
    const [allSpots, setAllSpots] = useState([]); // Store all available spots

    // Trail Data Configuration - Only use API data, no hardcoded trails
    const [dynamicTrails, setDynamicTrails] = useState([]);
    const location = useLocation();
    // Only use API trails and user journeys - no hardcoded default trails
    const trails = [...dynamicTrails, ...(user?.trails || [])];

    console.log("GalleryPage Trails Updated:", trails.map(t => t.id));

    // Handle Deep Linking
    useEffect(() => {
        if (location.state?.trailId) {
            const linkedTrailId = location.state.trailId;
            // Check if trail exists
            if (trails.find(t => t.id === linkedTrailId)) {
                setSelectedTrail(linkedTrailId);
            }
        }
    }, [location.state, trails]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Spots first
                const spotsRes = await fetch(API_ENDPOINTS.SPOTS);
                let fetchedSpots = [];
                if (spotsRes.ok) {
                    const data = await spotsRes.json();
                    fetchedSpots = data.results || data;
                    setAllSpots(fetchedSpots);
                }

                // Fetch Content for Packages
                const contentRes = await fetch(API_ENDPOINTS.CONTENT_JOURNEY);
                if (contentRes.ok) {
                    const data = await contentRes.json();

                    setPageContent({
                        title: data.timeline_title || 'Curate Your Journey',
                        description: data.timeline_description || 'Mark your milestones. Watch the path unfold.'
                    });

                    // Map packages to trails
                    if (data.packages && data.packages.length > 0) {
                        const apiTrails = data.packages.map((pkg, index) => {
                            // Map spot IDs to actual spot objects
                            // Backend now returns full spot objects, not IDs
                            const pkgSpots = pkg.spots || [];
                            // Ensure they are valid spot objects if needed, but serializer handles it.

                            // Backend returns snake_case, frontend component expects camelCase
                            const mappedSpots = pkgSpots.map(s => ({
                                ...s,
                                timing: s.ideal_time || s.timing,
                                idealTime: s.ideal_time,
                                rushHour: s.rush_hour,
                                image: getSpotImageUrl(s)
                            }));

                            return {
                                id: pkg.id || index,
                                name: pkg.title,
                                spots: mappedSpots
                            };
                        });
                        setDynamicTrails(apiTrails);
                        // Set initial selection to first dynamic trail if available
                        if (apiTrails.length > 0 && selectedTrail === 0) {
                            setSelectedTrail(apiTrails[0].id);
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to load data', error);
            }
        };
        fetchData();
    }, []);

    // Ensure selectedTrail is valid (if user trails change)
    const currentTrail = trails.find(t => t.id === selectedTrail) || trails[0];
    const currentSpots = currentTrail?.spots || [];

    const toggleVisited = (id) => {
        if (!user) {
            setAuthModalOpen(true);
            return;
        }

        let newVisited;
        if (visitedSpots.includes(id)) {
            newVisited = visitedSpots.filter(sid => sid !== id);
        } else {
            newVisited = [...visitedSpots, id];
        }
        setVisitedSpots(newVisited);

        // Check for completion
        const allCurrentSpotIds = currentSpots.map(s => s.id);
        const isComplete = allCurrentSpotIds.every(sid => newVisited.includes(sid));

        if (isComplete && !completionModalOpen) {
            triggerCelebration();
        }
    };

    const triggerCelebration = () => {
        setCompletionModalOpen(true);
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 2000 };

        const randomInRange = (min, max) => Math.random() * (max - min) + min;

        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);
    };

    // Handle mobile view resize
    useEffect(() => {
        const handleResize = () => setIsMobileView(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Calculate Curve Points
    // Coordinate Space: 1000 x 300 (horizontal) or 300 x 1000 (vertical on mobile)
    const WIDTH = isMobileView ? 300 : 1000;
    const HEIGHT = isMobileView ? 1000 : 300;

    const getPoint = (index, total) => {
        if (isMobileView) {
            // Vertical layout for mobile
            const y = (index / (total - 1)) * HEIGHT;
            const padding = 60;
            const safeY = padding + (y * (HEIGHT - 2 * padding) / HEIGHT);
            // Center X with slight sine wave for visual interest
            const x = (WIDTH / 2) + Math.sin((index / (total - 1)) * Math.PI) * 30;
            return { x, y: safeY };
        } else {
            // Horizontal layout for desktop
            const x = (index / (total - 1)) * WIDTH;
            const padding = 60;
            const safeX = padding + (x * (WIDTH - 2 * padding) / WIDTH);
            const y = (HEIGHT / 2) + Math.sin((index / (total - 1)) * Math.PI) * 60;
            return { x: safeX, y };
        }
    };

    const generatePath = (total) => {
        if (total < 2) return "";
        let d = "";
        const points = [];
        for (let i = 0; i < total; i++) {
            points.push(getPoint(i, total));
        }

        d += `M ${points[0].x} ${points[0].y} `;

        for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i];
            const p2 = points[i + 1];
            const cp1x = p1.x + (p2.x - p1.x) / 2;
            const cp2x = p1.x + (p2.x - p1.x) / 2;

            // Curve easing
            d += `C ${cp1x} ${p1.y}, ${cp2x} ${p2.y}, ${p2.x} ${p2.y} `;
        }
        return d;
    };

    // Tooltip Positioning Logic
    const getTooltipStyle = (index, total) => {
        const isLeft = index === 0; // First node
        const isRight = index === total - 1; // Last node

        let style = {
            position: 'absolute',
            top: 0,
            width: '340px',
            background: 'white',
            borderRadius: '24px',
            padding: '12px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
            display: 'flex',
            gap: '12px',
            pointerEvents: 'none',
            border: '1px solid rgba(0,0,0,0.05)',
            zIndex: 100
        };

        if (isLeft) {
            return {
                ...style,
                left: '-20px',
                transform: 'none', // Reset center transform
            };
        } else if (isRight) {
            return {
                ...style,
                right: '-20px',
                left: 'auto', // Override left
                transform: 'none',
            };
        } else {
            return {
                ...style,
                left: '50%',
                transform: 'translateX(-50%)',
            };
        }
    };

    // Calculate Progress based on visited spots
    // We find the index of the furthest visited spot in the current trail
    const getProgress = () => {
        if (currentSpots.length === 0) return 0;

        // Map current spots to their local index if visited
        const visitedIndices = currentSpots
            .map((spot, idx) => visitedSpots.includes(spot.id) ? idx : -1)
            .filter(idx => idx !== -1);

        if (visitedIndices.length === 0) return 0;

        const maxIndex = Math.max(...visitedIndices);
        // Calculate raw percentage
        // if 3 spots (0,1,2). Visited max 1. Progress = 0.5?
        return maxIndex / (currentSpots.length - 1);
    };

    return (
        <section style={{ padding: '8rem 1rem 4rem', background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            {/* Header */}
            <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '3.5rem', marginBottom: '1rem', background: 'linear-gradient(to right, var(--text-primary), var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {pageContent.title}
                </h2>
                <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 2rem' }}>
                    {pageContent.description}
                </p>

                {/* User Actions for Custom Trails */}
                {currentTrail && (currentTrail.user_id === user?.id || (user && currentTrail.id && String(currentTrail.id).startsWith('trail_'))) && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <button
                            onClick={() => navigate('/customize-path', { state: { journeyId: currentTrail.id, journeyData: currentTrail } })}
                            style={{
                                background: 'transparent',
                                border: '1px solid var(--accent-color)',
                                color: 'var(--text-primary)',
                                padding: '8px 16px',
                                borderRadius: '20px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            ✏️ Edit Trip
                        </button>
                        <DeleteWidget
                            onDelete={async () => {
                                await deleteJourney(currentTrail.id);
                                if (dynamicTrails.length > 0) setSelectedTrail(dynamicTrails[0].id);
                            }}
                        />
                    </div>
                )}

                {/* Trail Selector (Tabs) */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
                    <button
                        onClick={() => navigate('/customize-path')}
                        style={{
                            padding: '12px 24px',
                            borderRadius: '30px',
                            border: '1px dashed var(--accent-color)',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: '600',
                            background: 'transparent',
                            color: 'var(--accent-color)',
                            transition: 'all 0.3s ease',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        + New Trip
                    </button>
                    <div style={{ width: '1px', height: '30px', background: 'rgba(0,0,0,0.1)', margin: '0 10px' }}></div>
                    {trails.map((trail) => (
                        <button
                            key={trail.id}
                            onClick={() => setSelectedTrail(trail.id)}
                            style={{
                                padding: '12px 24px',
                                borderRadius: '30px',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '1rem',
                                fontWeight: '600',
                                background: selectedTrail === trail.id ? 'var(--accent-color)' : 'rgba(0,0,0,0.05)',
                                color: selectedTrail === trail.id ? 'white' : 'var(--text-secondary)',
                                transition: 'all 0.3s ease',
                                boxShadow: selectedTrail === trail.id ? '0 10px 20px -5px var(--accent-glow)' : 'none'
                            }}
                        >
                            {trail.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: '1200px', margin: '0 auto', width: '100%', position: 'relative' }}>

                {/* Visual Container */}
                <div style={{ position: 'relative', width: '100%', height: isMobileView ? '600px' : '400px' }}>

                    {/* SVG Curve Layer */}
                    <svg
                        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                        preserveAspectRatio="xMidYMid meet"
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', zIndex: 0 }}
                    >
                        {/* Background Track (Dashed) */}
                        <path
                            d={generatePath(currentSpots.length)}
                            stroke="rgba(0,0,0,0.1)"
                            strokeWidth="6"
                            fill="none"
                            strokeDasharray="15 15"
                            strokeLinecap="round"
                        />

                        {/* Progress Track (Black) */}
                        <motion.path
                            d={generatePath(currentSpots.length)}
                            stroke="black"
                            strokeWidth="6"
                            fill="none"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: getProgress() }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                        />
                    </svg>

                    {/* Nodes Layer */}
                    {currentSpots.map((spot, index) => {
                        const isVisited = visitedSpots.includes(spot.id);
                        const pos = getPoint(index, currentSpots.length);

                        // Convert internal pos (1000x300) to percentage for CSS positioning
                        const leftPct = (pos.x / WIDTH) * 100;
                        const topPct = (pos.y / HEIGHT) * 100;
                        const tooltipStyle = getTooltipStyle(index, currentSpots.length);

                        return (
                            <motion.div
                                key={spot.id}
                                style={{
                                    position: 'absolute',
                                    left: `${leftPct}%`,
                                    top: `${topPct}%`,
                                    transform: 'translate(-50%, -50%)',
                                    zIndex: 10
                                }}
                            >
                                {/* THE IMAGE ELEMENT */}
                                <motion.div
                                    onClick={() => toggleVisited(spot.id)}
                                    onMouseEnter={() => setHoveredSpot(spot)}
                                    onMouseLeave={() => setHoveredSpot(null)}
                                    whileHover={{ scale: 1.25, zIndex: 30 }}
                                    style={{
                                        width: '80px',
                                        height: '80px',
                                        borderRadius: '50%',
                                        border: isVisited ? '4px solid black' : '4px solid white',
                                        boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
                                        cursor: 'pointer',
                                        position: 'relative',
                                        background: 'white',
                                    }}
                                >
                                    <img
                                        src={getSpotImageUrl(spot, '/frames/1.png')}
                                        alt={spot.name}
                                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', opacity: isVisited ? 0.7 : 1, transition: 'opacity 0.3s' }}
                                        onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }}
                                    />

                                    {/* Visited Checkmark */}
                                    <AnimatePresence>
                                        {isVisited && (
                                            <motion.div
                                                initial={{ scale: 0, rotate: -45 }}
                                                animate={{ scale: 1, rotate: 0 }}
                                                exit={{ scale: 0 }}
                                                style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            >
                                                <span style={{ fontSize: '2.5rem', color: 'black', fontWeight: '900', textShadow: '0 2px 0 white' }}>✓</span>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* HOVER TOOLTIP */}
                                    <AnimatePresence>
                                        {hoveredSpot?.id === spot.id && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                                animate={{ opacity: 1, y: -160, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.8 }}
                                                style={tooltipStyle}
                                            >
                                                {/* Ideal Time Card */}
                                                <div style={{ flex: 1, position: 'relative', borderRadius: '16px', overflow: 'hidden', height: '120px' }}>
                                                    <img src={getSpotImageUrl(spot, '/frames/1.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }} />
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,128,0,0.85)', padding: '6px' }}>
                                                        <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: 'bold', display: 'block', textAlign: 'center' }}>✨ Ideal: {spot.idealTime}</span>
                                                    </div>
                                                </div>

                                                {/* Peak Time Card */}
                                                <div style={{ flex: 1, position: 'relative', borderRadius: '16px', overflow: 'hidden', height: '120px' }}>
                                                    <img src={getSpotImageUrl(spot, '/frames/1.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.8) contrast(1.2)' }} onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }} />
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(220,38,38,0.85)', padding: '6px' }}>
                                                        <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: 'bold', display: 'block', textAlign: 'center' }}>⚠️ Rush: {spot.rushHour}</span>
                                                    </div>
                                                </div>

                                                {/* Pointer */}
                                                <div style={{
                                                    position: 'absolute',
                                                    bottom: '-8px',
                                                    left: tooltipStyle.left === '50%' ? '50%' : (tooltipStyle.left ? '40px' : 'auto'),
                                                    right: tooltipStyle.right ? '40px' : 'auto',
                                                    marginLeft: tooltipStyle.left === '50%' ? '-8px' : 0,
                                                    width: '16px',
                                                    height: '16px',
                                                    background: 'white',
                                                    transform: 'rotate(45deg)'
                                                }} />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                </motion.div>

                                {/* Label */}
                                <div style={{ position: 'absolute', top: '90px', left: '50%', transform: 'translateX(-50%)', textAlign: 'center', width: '140px', pointerEvents: 'none' }}>
                                    <h4 style={{ fontSize: '1.1rem', margin: 0, fontWeight: '700', color: 'var(--text-primary)', textShadow: '0 2px 10px rgba(255,255,255,0.8)' }}>{spot.name}</h4>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{spot.timing}</span>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

            </div>

            {/* Completion Modal */}
            <AnimatePresence>
                {completionModalOpen && (
                    <div style={{
                        position: 'fixed', inset: 0, zIndex: 2000,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        pointerEvents: 'none' // Allow confetti click-through mostly, but maybe button needs clicks
                    }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.5, y: 100 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.5, y: 100 }}
                            style={{
                                background: 'rgba(255, 255, 255, 0.95)',
                                backdropFilter: 'blur(20px)',
                                padding: '3rem',
                                borderRadius: '30px',
                                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                                textAlign: 'center',
                                pointerEvents: 'auto', // Re-enable pointer events for modal content
                                border: '2px solid var(--accent-color)',
                                maxWidth: '90%',
                                width: '400px'
                            }}
                        >
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
                            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Hooray!</h2>
                            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.4' }}>
                                You have completed the <br /><span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>{currentTrail.name}</span><br /> trip successfully!
                            </p>
                            <button
                                onClick={() => setCompletionModalOpen(false)}
                                className="btn-primary"
                                style={{ padding: '12px 30px', fontSize: '1.1rem', borderRadius: '50px' }}
                            >
                                Awesome!
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
        </section>
    );
};

export default GalleryPage;
