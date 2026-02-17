import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuction } from '../context/AuctionContext';
import { loginUser } from '../services/api';

const Auction = () => {
    const navigate = useNavigate();
    const { unsoldPlayers, teams, sellPlayer } = useAuction();

    // --- STATE ---
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [currentBid, setCurrentBid] = useState('');
    const [selectedTeam, setSelectedTeam] = useState('');

    // --- AUTH CHECK ---
    useEffect(() => {
        const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
        setIsAuthenticated(loggedIn);
    }, []);

    const handleLogin = async () => {
        const result = await loginUser(username, password);
        if (result.success) setIsAuthenticated(true);
        else alert("Invalid Credentials!");
    };

    // --- HANDLERS ---
    if (!teams || teams.length === 0) return <div style={loadingStyle}>Loading Data...</div>;

    if (!isAuthenticated) {
        return (
            <div style={loadingStyle}>
                <div style={loginBoxStyle}>
                    <h2 style={{ color: '#333', margin: '0 0 20px 0' }}>Admin Access</h2>
                    <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} style={loginInputStyle} />
                    <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={loginInputStyle} />
                    <button onClick={handleLogin} style={loginBtnStyle}>LOGIN</button>
                </div>
            </div>
        );
    }

    if (!unsoldPlayers || unsoldPlayers.length === 0) {
        return (
            <div style={loadingStyle}>
                <h1 style={{ fontSize: '3rem', color: '#ffd700' }}>AUCTION COMPLETED</h1>
            </div>
        );
    }

    const player = unsoldPlayers[0];

    const handleSold = async () => {
        if (!selectedTeam || !currentBid) return alert("Select team and price!");

        const bidAmount = parseInt(currentBid);

        // --- NEW VALIDATION CHECK ---
        if (bidAmount < player.basePrice) {
            return alert(`Invalid Bid! Base price is ₹${player.basePrice}L.`);
        }

        const success = await sellPlayer(player, selectedTeam, bidAmount);
        if (success) {
            alert(`Sold to ${selectedTeam}!`);
            setCurrentBid('');
            setSelectedTeam('');
        } else {
            alert("Insufficient Budget!");
        }
    };

    return (
        <div style={pageContainer}>
            <div style={contentWrapper}>

                {/* --- 1. PLAYER CARD (Scaled Down) --- */}
                <div style={playerCardStyle}>

                    {/* LEFT SIDE (Gold Area) */}
                    <div style={leftSection}>

                        <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
                            {/* Photo (Reduced) */}
                            <img
                                src={`/players/${player.id}.png`}
                                onError={(e) => e.target.src = 'https://via.placeholder.com/150?text=No+Img'}
                                alt={player.name}
                                style={photoStyle}
                            />

                            {/* Flag (Reduced) */}
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/c/cd/Flag_of_Afghanistan.svg"
                                alt="Flag"
                                style={{
                                    width: '45px',
                                    marginTop: '10px',
                                    borderRadius: '4px',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
                                    border: '1px solid rgba(255,255,255,0.5)'
                                }}
                            />
                        </div>

                        <div style={{ marginTop: '15px' }}>
                            <h1 style={nameStyle}>{player.name}</h1>
                            <h2 style={roleStyle}>{player.role}</h2>
                        </div>

                        {/* Base Price */}
                        <div style={priceBox}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#555', marginBottom: '2px' }}>BASE PRICE</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#000', lineHeight: 1 }}>₹{player.basePrice}L</div>
                        </div>
                    </div>

                    {/* RIGHT SIDE (Stats Overlay) */}
                    <div style={rightSection}>

                        <div style={statsContainer}>
                            <h3 style={{ color: '#ffd700', borderBottom: '2px solid #ffd700', paddingBottom: '6px', margin: '0 0 12px 0', fontSize: '1.1rem', textTransform: 'uppercase' }}>
                                Player Statistics
                            </h3>

                            {(() => {
                                // Parse stats string into key-value pairs
                                const parsedStats = {};
                                if (player.stats && typeof player.stats === 'string') {
                                    player.stats.split(',').forEach(part => {
                                        const [key, value] = part.split(':').map(s => s.trim());
                                        if (key && value) parsedStats[key.toUpperCase()] = value;
                                    });
                                }

                                const role = (player.role || '').toLowerCase();
                                const isBatter = role.includes('batsman') || role.includes('wk-batter');
                                const isBowler = role.includes('bowler');
                                const isAllRounder = role.includes('all-rounder');

                                if (isAllRounder) {
                                    return (
                                        <>
                                            <div style={{ ...statRow, opacity: 0.6, fontSize: '0.75rem', borderBottom: 'none', paddingBottom: 0 }}><span>— BATTING —</span></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Runs</span><b>{parsedStats['RUNS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Average</span><b>{parsedStats['AVG'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Strike Rate</span><b>{parsedStats['SR'] || '-'}</b></div>
                                            <div style={{ ...statRow, opacity: 0.6, fontSize: '0.75rem', borderBottom: 'none', paddingBottom: 0 }}><span>— BOWLING —</span></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Wickets</span><b>{parsedStats['WKTS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Economy</span><b>{parsedStats['ECO'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Strike Rate</span><b>{parsedStats['SR'] || '-'}</b></div>
                                        </>
                                    );
                                } else if (isBowler) {
                                    return (
                                        <>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Wickets</span><b>{parsedStats['WKTS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Average</span><b>{parsedStats['AVG'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Strike Rate</span><b>{parsedStats['SR'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Economy</span><b>{parsedStats['ECO'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Overs</span><b>{parsedStats['OVERS'] || '-'}</b></div>
                                        </>
                                    );
                                } else {
                                    // Batsman or WK-Batter
                                    return (
                                        <>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Runs</span><b>{parsedStats['RUNS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Average</span><b>{parsedStats['AVG'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Strike Rate</span><b>{parsedStats['SR'] || '-'}</b></div>
                                        </>
                                    );
                                }
                            })()}
                        </div>

                    </div>
                </div>


                {/* --- 2. CONTROLS (Right Panel - Scaled Down) --- */}
                <div style={controlsPanel}>

                    {/* Buying Team */}
                    <div style={{ marginBottom: 'auto' }}>
                        <label style={{ display: 'block', color: '#ccc', fontSize: '0.7rem', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Select Buyer</label>
                        <select
                            onChange={(e) => setSelectedTeam(e.target.value)}
                            value={selectedTeam}
                            style={teamSelectStyle}
                        >
                            <option value="">-- Choose Team --</option>
                            {teams.map(t => (
                                <option key={t.id} value={t.id}>{t.name.toUpperCase()}</option>
                            ))}
                        </select>
                    </div>

                    {/* Bid Input */}
                    <div>
                        <label style={{ display: 'block', color: '#ccc', fontSize: '0.7rem', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Final Bid (Lakhs)</label>
                        <input
                            type="number"
                            placeholder="0"
                            value={currentBid}
                            onChange={(e) => setCurrentBid(e.target.value)}
                            style={bidInputStyle}
                        />
                    </div>

                    {/* SOLD BUTTON */}
                    <button onClick={handleSold} style={soldBtnStyle}>
                        SOLD
                    </button>
                </div>

            </div>
        </div>
    );
};

// --- STYLES (Kept exactly as previous 10% reduced version) ---

const pageContainer = {
    height: 'calc(100vh - 90px)',
    overflow: 'hidden',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    padding: '20px',
    boxSizing: 'border-box'
};

const contentWrapper = {
    display: 'flex',
    width: '100%',
    maxWidth: '1100px',
    height: '450px',
    justifyContent: 'space-between',
    alignItems: 'stretch'
};

// --- PLAYER CARD ---
const playerCardStyle = {
    flex: '1',
    marginRight: '25px',
    borderRadius: '12px',
    boxShadow: '0 15px 40px rgba(0,0,0,0.6)',
    border: '3px solid #fff',
    overflow: 'hidden',
    position: 'relative',

    // Gradient
    background: `
        linear-gradient(90deg, 
            #ffd700 0%, 
            #ffd700 25%, 
            rgba(255, 215, 0, 0.8) 35%, 
            rgba(0,0,0,0.4) 55%
        ),
        url('/slide2.jpg')
    `,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex'
};

const leftSection = {
    width: '30%',
    minWidth: '260px',
    padding: '25px',
    display: 'flex', flexDirection: 'column',
    justifyContent: 'center',
    color: '#000',
    zIndex: 2
};

const rightSection = {
    flex: 1,
    padding: '25px',
    display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end',
    zIndex: 2
};

const photoStyle = {
    width: '135px', height: '135px',
    borderRadius: '50%', border: '4px solid #fff',
    objectFit: 'cover', boxShadow: '0 6px 15px rgba(0,0,0,0.3)'
};

const nameStyle = { fontSize: '2.2rem', fontWeight: '800', margin: '0', lineHeight: 1, textTransform: 'uppercase' };
const roleStyle = { fontSize: '1.1rem', fontWeight: '600', margin: '4px 0 0 0', color: '#333' };

const priceBox = {
    marginTop: 'auto', background: 'rgba(255,255,255,0.4)', padding: '8px 12px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.1)'
};

const statsContainer = {
    width: '250px',
    background: 'rgba(0, 0, 0, 0.7)',
    padding: '20px', borderRadius: '10px',
    backdropFilter: 'blur(5px)', border: '1px solid rgba(255,255,255,0.3)',
    color: 'white',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
};

const statRow = {
    display: 'flex', justifyContent: 'space-between', fontSize: '1rem',
    borderBottom: '1px solid rgba(255,255,255,0.2)', padding: '6px 0',
    fontWeight: 'bold'
};

// --- CONTROLS ---
const controlsPanel = {
    width: '220px',
    display: 'flex', flexDirection: 'column',
    justifyContent: 'flex-start',
    gap: '15px',
    background: 'rgba(0, 0, 0, 0.7)',
    padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
};

const teamSelectStyle = {
    width: '100%', padding: '10px', fontSize: '0.9rem', fontWeight: 'bold',
    background: '#0056b3', color: 'white', border: '1px solid white', borderRadius: '5px',
    cursor: 'pointer', outline: 'none'
};

const bidInputStyle = {
    width: '100%', padding: '10px', fontSize: '1.1rem', fontWeight: 'bold',
    textAlign: 'center', borderRadius: '5px', border: 'none', outline: 'none'
};

const soldBtnStyle = {
    width: '100%', padding: '8px', fontSize: '1.1rem', fontWeight: 'bold',
    background: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px',
    cursor: 'pointer', textTransform: 'uppercase',
    boxShadow: '0 4px 8px rgba(211, 47, 47, 0.4)',
    marginTop: '10px'
};

// --- UTILS ---
const loadingStyle = { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '1.5rem', background: 'rgba(0,0,0,0.8)' };
const loginBoxStyle = { background: 'white', padding: '30px', borderRadius: '10px', width: '300px', textAlign: 'center' };
const loginInputStyle = { width: '100%', padding: '10px', marginBottom: '15px', border: '1px solid #ccc', borderRadius: '5px' };
const loginBtnStyle = { width: '100%', padding: '10px', background: '#1e3c72', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' };

export default Auction;