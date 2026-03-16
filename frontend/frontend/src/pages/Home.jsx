import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, resetAuctionData } from '../services/api';

const Home = () => {
    const navigate = useNavigate();

    // --- AUTH STATE ---
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [resetPass, setResetPass] = useState('');

    // --- CAROUSEL STATE ---
    const [currentSlide, setCurrentSlide] = useState(0);
    const slides = [
        "/slide1.jpg",
        "/slide2.jpg",
        "/slide3.jpg"
    ];

    // Auto-advance slides every 5 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            nextSlide();
        }, 5000);

        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight') nextSlide();
            if (e.key === 'ArrowLeft') prevSlide();
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            clearInterval(timer);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [currentSlide]);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    };

    const goToSlide = (index) => {
        setCurrentSlide(index);
    };

    // --- AUTH HANDLERS ---
    const handleStartClick = () => {
        if (localStorage.getItem('isLoggedIn') === 'true') {
            navigate('/auction');
        } else {
            setShowLoginModal(true);
        }
    };

    const handleLoginSubmit = async () => {
        const result = await loginUser(username, password);
        if (result.success) {
            setShowLoginModal(false);
            navigate('/auction');
        } else {
            alert("Invalid Credentials!");
        }
    };

    const handleResetSubmit = async () => {
        if (resetPass === 'admin123') {
            if (confirm("Are you sure? This will delete all auction progress.")) {
                await resetAuctionData();
                
                // Clear ALL auction and match data
                const keysToClear = [
                    'isLoggedIn',
                    'ipl_auction_data',
                    'ipl_match_players',
                    'ipl_saved_matches',
                    'ipl_match_results',
                    'ipl_fixture_matches',
                    'ipl_top_teams',
                    'ipl_selected_match',
                    'ipl_team_a',
                    'ipl_team_b',
                    'ipl_fixtures_locked',
                    'ipl_points_table'
                ];
                keysToClear.forEach(k => localStorage.removeItem(k));

                // Clear session storage
                sessionStorage.clear();

                setShowResetModal(false);
                window.location.href = '/'; // Hard redirect to home
            }
        } else {
            alert("Wrong Password!");
        }
    };

    return (
        <div style={{
            position: 'relative',
            height: 'calc(100vh - 90px)', // Full height minus Navbar
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white'
        }}>

            {/* --- 1. BACKGROUND SLIDESHOW --- */}
            {slides.map((slide, index) => (
                <div
                    key={index}
                    style={{
                        position: 'absolute',
                        top: 0, left: 0, width: '100%', height: '100%',
                        backgroundImage: `url(${slide})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        opacity: index === currentSlide ? 1 : 0, // Fade Logic
                        transition: 'opacity 1s ease-in-out',
                        zIndex: 0
                    }}
                />
            ))}

            {/* Dark Overlay (to make text readable) */}
            <div style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                background: 'rgba(0,0,0,0.5)', zIndex: 1
            }}></div>


            {/* --- 2. MAIN CONTENT (Title & Button) --- */}
            <div style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
                <h1 style={{
                    fontSize: '2.5rem', color: '#f0f0f0', marginBottom: '10px',
                    textTransform: 'uppercase', letterSpacing: '3px'
                }}>
                    E-Cell Promotions and Outreach
                </h1>
                <p style={{
                    fontSize: '1.5rem', color: '#f0f0f0', marginBottom: '10px',
                    textTransform: 'uppercase', letterSpacing: '2px'
                }}>
                    presents
                </p>
                <p style={{
                    fontSize: '5rem', margin: '0 0 20px 0',
                    textShadow: '0 0 30px #00c6ff', fontWeight: '800'
                }}>
                    IPL 2026
                </p>

                <button
                    onClick={handleStartClick}
                    style={{
                        padding: '15px 50px', fontSize: '1.5rem', fontWeight: 'bold',
                        background: 'linear-gradient(45deg, #ffcc00, #ffaa00)',
                        color: '#000', border: '4px solid white', borderRadius: '50px',
                        cursor: 'pointer', boxShadow: '0 0 30px rgba(255, 204, 0, 0.6)',
                        transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.transform = 'scale(1.05)';
                        e.target.style.background = 'white';
                        e.target.style.color = '#d32f2f';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'scale(1)';
                        e.target.style.background = 'linear-gradient(45deg, #ffcc00, #ffaa00)';
                        e.target.style.color = '#000';
                    }}
                >
                    ENTER AUCTION ROOM ➔
                </button>
            </div>


            {/* --- 3. CONTROLS (Arrows) --- */}

            {/* Left Arrow */}
            <div
                onClick={prevSlide}
                style={{ ...arrowStyle, left: '20px' }}
            >
                ❮
            </div>

            {/* Right Arrow */}
            <div
                onClick={nextSlide}
                style={{ ...arrowStyle, right: '20px' }}
            >
                ❯
            </div>


            {/* --- 4. INDICATORS (Dots) --- */}
            <div style={{
                position: 'absolute', bottom: '30px', left: '50%',
                transform: 'translateX(-50%)', display: 'flex', gap: '15px', zIndex: 10
            }}>
                {slides.map((_, index) => (
                    <div
                        key={index}
                        onClick={() => goToSlide(index)}
                        style={{
                            width: '12px', height: '12px', borderRadius: '50%',
                            background: index === currentSlide ? '#ffcc00' : 'rgba(255,255,255,0.5)',
                            cursor: 'pointer', border: '1px solid white',
                            transition: 'all 0.3s ease'
                        }}
                    />
                ))}
            </div>


            {/* --- 5. MODALS (Login & Reset) --- */}

            {/* Reset Button (Top Right) */}
            <button
                onClick={() => setShowResetModal(true)}
                style={{
                    position: 'absolute', top: '20px', right: '20px',
                    padding: '8px 15px', background: 'rgba(211, 47, 47, 0.8)', color: 'white',
                    border: '1px solid #ffaaaa', borderRadius: '5px', cursor: 'pointer', zIndex: 20
                }}
            >
                ↻ Reset
            </button>

            {/* Login Modal */}
            {showLoginModal && (
                <div style={modalOverlay}>
                    <div style={modalBox}>
                        <h2 style={{ color: '#333' }}>Admin Login</h2>
                        <input type="text" placeholder="Username" onChange={e => setUsername(e.target.value)} style={inputStyle} />
                        <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} style={inputStyle} />
                        <button onClick={handleLoginSubmit} style={btnStyle}>Login</button>
                        <button onClick={() => setShowLoginModal(false)} style={cancelStyle}>Cancel</button>
                    </div>
                </div>
            )}

            {/* Reset Modal */}
            {showResetModal && (
                <div style={modalOverlay}>
                    <div style={modalBox}>
                        <h2 style={{ color: '#d32f2f' }}>⚠️ RESET DATA</h2>
                        <input type="password" placeholder="Admin Password" onChange={e => setResetPass(e.target.value)} style={inputStyle} />
                        <button onClick={handleResetSubmit} style={{ ...btnStyle, background: '#d32f2f' }}>Reset</button>
                        <button onClick={() => setShowResetModal(false)} style={cancelStyle}>Cancel</button>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- STYLES ---

const arrowStyle = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '3rem',
    color: 'white',
    cursor: 'pointer',
    zIndex: 10,
    background: 'rgba(0,0,0,0.3)',
    borderRadius: '50%',
    width: '60px',
    height: '60px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    userSelect: 'none',
    transition: 'background 0.3s'
};

const modalOverlay = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 };
const modalBox = { background: 'white', padding: '30px', borderRadius: '10px', width: '300px', textAlign: 'center' };
const inputStyle = { width: '100%', padding: '10px', margin: '10px 0', borderRadius: '5px', border: '1px solid #ccc' };
const btnStyle = { width: '100%', padding: '10px', background: '#1e3c72', color: 'white', border: 'none', borderRadius: '5px', marginTop: '10px', cursor: 'pointer' };
const cancelStyle = { ...btnStyle, background: '#ccc', color: '#333' };

export default Home;