import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuction } from '../context/AuctionContext';
import { loginUser } from '../services/api';
import { assetUrl } from '../utils/assetUrl';

const Auction = () => {
    const navigate = useNavigate();
    const { 
        unsoldPlayers, teams, sellPlayer, markAsUnsold, 
        loading, unsoldPool, startUnsoldAuction
    } = useAuction();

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

    // --- NO SCROLLBARS ---
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = 'auto'; };
    }, []);

    const handleLogin = async () => {
        const result = await loginUser(username, password);
        if (result.success) setIsAuthenticated(true);
        else alert("Invalid Credentials!");
    };

    // --- HANDLERS ---
    if (loading) return <div style={loadingStyle}>Loading Auction Data...</div>;
    if (!teams || teams.length === 0) return <div style={loadingStyle}>No teams loaded. Please reset.</div>;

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

    if (loading) {
        return (
            <div style={loadingStyle}>
                <div style={{ color: 'white', fontSize: '1.5rem' }}>Loading Auction Data...</div>
            </div>
        );
    }

    if (!unsoldPlayers || unsoldPlayers.length === 0) {
        if (unsoldPool && unsoldPool.length > 0) {
            // --- UNSOLD PLAYERS REVIEW SCREEN ---
            const parseStatsLocal = (statsStr) => {
                if (!statsStr) return {};
                const stats = {};
                statsStr.split(',').forEach(part => {
                    const [key, value] = (part || '').split(':').map(s => s.trim());
                    if (key && value) {
                        let k = key.toUpperCase();
                        if (k === 'ECONOMY' || k === 'ECON' || k === 'ECO') k = 'ECO';
                        if (k === 'WICKETS' || k === 'WKTS') k = 'WKTS';
                        stats[k] = value;
                    }
                });
                return stats;
            };

            const getPlayersByRole = (roleType) => {
                const normalizedRole = roleType.toLowerCase();
                return unsoldPool.filter(p => {
                    const pRole = p.role.toLowerCase();
                    if (normalizedRole === 'batter') return (pRole.includes('batter') || pRole.includes('batsman')) && !pRole.includes('wk');
                    return pRole.includes(normalizedRole);
                });
            };

            const batters = getPlayersByRole('Batter');
            const bombers = getPlayersByRole('Bowler');
            const allRounders = getPlayersByRole('All-Rounder');
            const wks = getPlayersByRole('WK-Batter');

            const batStatCols = [ { key: 'RUNS', label: 'RUNS' }, { key: 'AVG', label: 'BAT AVG' }, { key: 'SR', label: 'BAT SR' } ];
            const bowlStatCols = [ { key: 'OVERS', label: 'OVERS' }, { key: 'WKTS', label: 'WKTS' }, { key: 'BOWL_AVG', label: 'BOWL AVG' }, { key: 'BOWL_SR', label: 'BOWL SR' }, { key: 'ECO', label: 'ECO' } ];
            const arCols = [...batStatCols, ...bowlStatCols];

            const RoleTable = ({ title, players, statColumns }) => {
                if (players.length === 0) return null;
                return (
                    <div style={{ marginBottom: '30px' }}>
                        <h3 style={roleHeaderStyle}>{title}</h3>
                        <div style={tableWrapper}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr>
                                        <th style={{ ...thStyle, width: '300px' }}>Player</th>
                                        <th style={{ ...thStyle, textAlign: 'center' }}>Base Price</th>
                                        {statColumns.map(col => (
                                            <th key={col.label} style={{ ...thStyle, textAlign: 'center' }}>{col.label}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {players.map((p, index) => {
                                        const stats = parseStatsLocal(p.stats);
                                        return (
                                            <tr key={index} style={index % 2 === 0 ? trEven : trOdd}>
                                                <td style={tdStyle}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                        <img src={p.photo} alt={p.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #444' }} onError={(e) => { e.target.style.display = 'none'; }} />
                                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                            <div style={{ fontWeight: '700', color: 'white', lineHeight: 1.2 }}>{p.name}</div>
                                                            {p.flag && <img src={p.flag} alt={p.nationality} style={{ width: '18px', borderRadius: '2px' }} />}
                                                        </div>
                                                        {p.role.includes('WK') && <span style={wkBadgeStyle}>WK</span>}
                                                    </div>
                                                </td>
                                                <td style={{ ...tdStyle, color: '#4ade80', fontWeight: 'bold', textAlign: 'center', fontFamily: 'monospace' }}>
                                                    ₹{p.basePrice} L
                                                </td>
                                                {statColumns.map(col => <td key={col.label} style={tdStat}>{stats[col.key] || '-'}</td>)}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            };

            return (
                <div style={{ ...pageContainer, background: `url(${assetUrl('/stadium_bg.jpg')}) center/cover no-repeat`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', overflowY: 'auto' }}>
                    <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(circle, transparent 20%, #0f172a 100%)', zIndex: 1, pointerEvents: 'none' }}></div>
                    
                    <div style={{ zIndex: 2, width: '100%', maxWidth: '1100px', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '20px' }}>
                        <h1 style={{ fontSize: '3rem', color: '#ffd700', textShadow: '0 0 20px rgba(255,215,0,0.5)', marginBottom: '30px', textTransform: 'uppercase', textAlign: 'center' }}>
                            Unsold Players Review
                        </h1>
                        
                        <button 
                            onClick={startUnsoldAuction} 
                            style={{ background: '#d32f2f', color: 'white', padding: '15px 40px', fontSize: '1.2rem', fontWeight: 'bold', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 6px 15px rgba(211, 47, 47, 0.5)', marginBottom: '40px', textTransform: 'uppercase', letterSpacing: '1px' }}
                        >
                            START UNSOLD PLAYERS AUCTION
                        </button>
                        
                        <div style={{ width: '100%' }}>
                            <RoleTable title="🏏 BATTERS" players={batters} statColumns={batStatCols} />
                            <RoleTable title="🧤 WK-BATTERS" players={wks} statColumns={batStatCols} />
                            <RoleTable title="⚔️ ALL-ROUNDERS" players={allRounders} statColumns={arCols} />
                            <RoleTable title="⚾ BOWLERS" players={bombers} statColumns={bowlStatCols} />
                        </div>
                    </div>
                </div>
            );
        }

        // --- ALL PLAYERS PROCESSED (Both pools empty) ---
        return (
            <div style={loadingStyle}>
                <div style={{ textAlign: 'center' }}>
                    <h1 style={{ fontSize: '2.5rem', color: '#ffd700', marginBottom: '20px' }}>
                        All Players Processed
                    </h1>
                    <p style={{ color: '#ccc', marginBottom: '30px' }}>All players have been processed.</p>
                    <div style={{ marginTop: '20px' }}>
                        <button 
                            onClick={handleResetAuction}
                            style={{ background: 'transparent', color: '#888', border: '1px solid #444', borderRadius: '4px', padding: '5px 15px', cursor: 'pointer' }}
                        >
                            Reset Auction
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const player = unsoldPlayers[0];
    if (!player) return <div style={loadingStyle}>Loading Player...</div>;

    const handleSold = async () => {
        if (!selectedTeam || !currentBid) return alert("Select team and price!");

        const bidAmount = parseInt(currentBid);
        if (bidAmount < player.basePrice) {
            return alert(`Invalid Bid! Base price is ₹${player.basePrice}L.`);
        }

        const success = await sellPlayer(player, selectedTeam, bidAmount);
        if (success) {
            setCurrentBid('');
            setSelectedTeam('');
        } else {
            alert("Insufficient Budget!");
        }
    };

    const handleUnsold = () => {
        markAsUnsold(player);
        setSelectedTeam('');
        setCurrentBid('');
    };

    const handleResetAuction = () => {
        const pass = window.prompt("Enter Admin Password to Reset:");
        if (pass === 'admin123') {
            if (window.confirm("Are you sure? This will clear all teams and progress.")) {
                import('../services/api').then(({ resetAuctionData }) => {
                    resetAuctionData().then(() => {
                        localStorage.clear();
                        window.location.hash = '#/';
                        window.location.reload();
                    });
                });
            }
        } else if (pass !== null) {
            alert("Incorrect Password!");
        }
    };

    return (
        <div style={pageContainer}>
            <div style={contentWrapper}>

                {/* --- 1. PLAYER CARD (Scaled Down) --- */}
                <div style={playerCardStyle}>

                    {/* LEFT SIDE (Gold Area) */}
                    <div style={leftSection}>

                        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                            {/* Photo (Reduced) */}
                            <img
                                key={player.id}
                                src={player.photo}
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    console.warn("Failed to load player photo:", player.photo);
                                }}
                                onLoad={(e) => {
                                    e.target.style.display = 'block';
                                }}
                                alt={player.name}
                                style={photoStyle}
                            />
                            {/* Flag (Enlarged and Repositioned) */}
                            {player.flag && (
                                <img
                                    src={player.flag}
                                    alt={player.nationality}
                                    style={{
                                        width: '80px',
                                        marginTop: '10px',
                                        borderRadius: '6px',
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                                        border: '2px solid white'
                                    }}
                                />
                            )}
                        </div>

                        <div style={{ marginTop: '15px' }}>
                            <h1 style={nameStyle}>{player.name}</h1>
                            <h2 style={roleStyle}>{player.role}</h2>
                        </div>

                        {/* Base Price */}
                        <div style={priceBox}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#555', marginBottom: '2px' }}>BASE PRICE</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#000', lineHeight: 1 }}>₹{player.basePrice}L</div>
                                {player.isRecirculated && (
                                    <div style={{ background: '#d32f2f', color: '#fff', fontSize: '0.7rem', padding: '3px 6px', borderRadius: '4px', fontWeight: 'bold', border: '1px solid #ff5252' }}>
                                        UNSOLD PLAYER
                                    </div>
                                )}
                            </div>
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
                                        if (key && value) {
                                            const k = key.toUpperCase();
                                            parsedStats[k] = value;
                                        }
                                    });
                                }

                                const role = (player.role || '').toLowerCase();
                                const isBatter = role.includes('batter');
                                const isBowler = role.includes('bowler');
                                const isAllRounder = role.includes('all-rounder');

                                if (isAllRounder) {
                                    return (
                                        <>
                                            <div style={{ ...statRow, opacity: 0.6, fontSize: '0.75rem', borderBottom: 'none', paddingBottom: 0 }}><span>— BATTING —</span></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Runs</span><b>{parsedStats['RUNS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Bat Avg</span><b>{parsedStats['AVG'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Bat SR</span><b>{parsedStats['SR'] || '-'}</b></div>
                                            <div style={{ ...statRow, opacity: 0.6, fontSize: '0.75rem', borderBottom: 'none', paddingBottom: 0 }}><span>— BOWLING —</span></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Overs</span><b>{parsedStats['OVERS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Wickets</span><b>{parsedStats['WKTS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Economy</span><b>{parsedStats['ECO'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Bowl SR</span><b>{parsedStats['BOWL_SR'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Bowl Avg</span><b>{parsedStats['BOWL_AVG'] || '-'}</b></div>
                                        </>
                                    );
                                } else if (isBowler) {
                                    return (
                                        <>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Overs</span><b>{parsedStats['OVERS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Wickets</span><b>{parsedStats['WKTS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Economy</span><b>{parsedStats['ECO'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Bowl SR</span><b>{parsedStats['BOWL_SR'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Bowl Avg</span><b>{parsedStats['BOWL_AVG'] || '-'}</b></div>
                                        </>
                                    );
                                } else {
                                    // Batter or WK-Batter
                                    return (
                                        <>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Runs</span><b>{parsedStats['RUNS'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Bat Avg</span><b>{parsedStats['AVG'] || '-'}</b></div>
                                            <div style={statRow}><span style={{ opacity: 0.8 }}>Bat SR</span><b>{parsedStats['SR'] || '-'}</b></div>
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
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <label style={{ color: '#ccc', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Select Buyer</label>
                            {selectedTeam && (
                                <span style={{ color: '#ffd700', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                    Purse: ₹{teams.find(t => t.id === selectedTeam)?.budget}L
                                </span>
                            )}
                        </div>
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
                    <div style={{ marginTop: 'auto' }}>
                        <label style={{ display: 'block', color: '#ccc', fontSize: '0.7rem', marginBottom: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>Final Bid (Lakhs)</label>
                        <input
                            type="number"
                            placeholder="0"
                            value={currentBid}
                            onChange={(e) => setCurrentBid(e.target.value)}
                            style={bidInputStyle}
                        />
                    </div>

                    {/* ACTION BUTTONS */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button onClick={handleSold} style={soldBtnStyle}>
                            SOLD
                        </button>
                        <button onClick={handleUnsold} style={unsoldBtnStyle}>
                            UNSOLD
                        </button>
                    </div>

                    <button 
                        onClick={handleResetAuction}
                        style={{
                            ...soldBtnStyle,
                            background: '#d32f2f',
                            fontSize: '0.65rem',
                            height: '30px',
                            marginTop: '10px',
                            padding: '5px'
                        }}
                    >
                        RESET AUCTION
                    </button>
                </div>

            </div>
        </div>
    );
};

// --- STYLES (Kept exactly as previous 10% reduced version) ---

const pageContainer = {
    height: 'calc(100vh - 76px)',
    overflow: 'hidden',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    padding: '20px',
    boxSizing: 'border-box',
    userSelect: 'none'
};

const contentWrapper = {
    display: 'flex',
    width: '100%',
    maxWidth: '1120px',
    height: '460px',
    justifyContent: 'space-between',
    alignItems: 'stretch'
};

// --- PLAYER CARD ---
const playerCardStyle = {
    flex: '1',
    marginRight: '25px',
    borderRadius: '20px',
    boxShadow: '0 10px 0 var(--jl-border)',
    border: '2px solid var(--jl-border)',
    overflow: 'hidden',
    position: 'relative',

    background: `
        linear-gradient(95deg, 
            var(--jl-accent) 0%, 
            var(--jl-accent) 36%, 
            var(--jl-card-bg) 56%,
            var(--jl-card-bg) 100%
        )
    `,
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
    width: '235px',
    display: 'flex', flexDirection: 'column',
    justifyContent: 'flex-start',
    gap: '14px',
    background: 'var(--jl-card-bg)',
    backdropFilter: 'blur(14px)',
    padding: '20px', borderRadius: '20px', border: '2px solid var(--jl-border)',
    boxShadow: '0 10px 0 var(--jl-border)'
};

const teamSelectStyle = {
    width: '100%', padding: '10px', fontSize: '0.9rem', fontWeight: 'bold',
    background: 'var(--jl-surface)', color: '#000', border: '1.5px solid var(--jl-border)', borderRadius: '10px',
    cursor: 'pointer', outline: 'none'
};

const bidInputStyle = {
    width: '100%', padding: '10px', fontSize: '1.1rem', fontWeight: 'bold',
    textAlign: 'center', borderRadius: '10px', border: '1.5px solid var(--jl-border)', outline: 'none'
};

const soldBtnStyle = {
    width: '100%', padding: '11px', fontSize: '1.05rem', fontWeight: '800',
    background: 'var(--jl-accent)', color: '#000', border: '1.5px solid var(--jl-border)', borderRadius: '51px',
    cursor: 'pointer', textTransform: 'uppercase',
    boxShadow: '0 4px 0 var(--jl-border)',
};

const unsoldBtnStyle = {
    width: '100%', padding: '11px', fontSize: '1.05rem', fontWeight: '800',
    background: '#ff6b6b', color: '#000', border: '1.5px solid var(--jl-border)', borderRadius: '51px',
    cursor: 'pointer', textTransform: 'uppercase',
    boxShadow: '0 4px 0 var(--jl-border)',
};

const startAuctionBtnStyle = {
    width: '100%', padding: '12px', fontSize: '0.95rem', fontWeight: '800',
    background: 'var(--jl-highlight)', color: '#000', border: '1.5px solid var(--jl-border)', borderRadius: '51px',
    cursor: 'pointer', textTransform: 'uppercase',
    marginTop: '10px', letterSpacing: '0.5px',
    boxShadow: '0 4px 0 var(--jl-border)',
    transition: 'all 0.2s ease'
};

// --- UTILS ---
const loadingStyle = { height: 'calc(100vh - 76px)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--jl-accent)', fontSize: '1.5rem', background: 'transparent' };
const loginBoxStyle = { background: 'white', color: '#000', padding: '30px', borderRadius: '20px', border: '2px solid var(--jl-border)', boxShadow: '0 10px 0 var(--jl-border)', width: '320px', textAlign: 'center' };
const loginInputStyle = { width: '100%', padding: '10px 12px', marginBottom: '12px', border: '1.5px solid var(--jl-border)', borderRadius: '10px' };
const loginBtnStyle = { width: '100%', padding: '11px', background: 'var(--jl-highlight)', color: '#000', border: '1.5px solid var(--jl-border)', borderRadius: '51px', cursor: 'pointer', fontWeight: '800', boxShadow: '0 4px 0 var(--jl-border)' };

// --- ROLE TABLE STYLES ---
const roleHeaderStyle = { color: '#ffd700', borderLeft: '4px solid #ffd700', paddingLeft: '15px', marginBottom: '15px', fontSize: '1.3rem', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '1px' };
const tableWrapper = { borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(20, 30, 48, 0.6)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', overflowX: 'auto' };
const tableStyle = { width: '100%', borderCollapse: 'collapse' };
const thStyle = { background: '#1e293b', padding: '12px 15px', textAlign: 'left', color: '#94a3b8', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px', borderBottom: '1px solid rgba(255,255,255,0.1)', whiteSpace: 'nowrap' };
const tdStyle = { padding: '12px 15px', borderBottom: '1px solid rgba(255,255,255,0.05)', verticalAlign: 'middle', fontSize: '0.9rem', whiteSpace: 'nowrap' };
const tdStat = { ...tdStyle, color: '#ccc', fontFamily: 'monospace', fontSize: '0.85rem', textAlign: 'center' };
const trEven = { background: 'rgba(255,255,255,0.02)' };
const trOdd = { background: 'transparent' };
const wkBadgeStyle = { background: '#ffd700', color: '#000', fontSize: '0.65rem', fontWeight: '900', padding: '2px 5px', borderRadius: '4px', marginLeft: '5px' };

export default Auction;