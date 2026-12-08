import { useParams, Link } from 'react-router-dom';
import { useAuction } from '../context/AuctionContext';

const TeamDetail = () => {
    const { id } = useParams();
    const { teams, loading, removePlayer } = useAuction();

    if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Loading...</div>;

    const team = teams.find(t => t.id === id);
    if (!team) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Team not found.</div>;

    const handleRemove = (player) => {
        if (window.confirm(`Are you sure you want to remove ${player.name} from the team? They will be returned to the unsold pool and the team will be refunded ₹${player.soldPrice} L.`)) {
            removePlayer(player, team.id);
        }
    };

    // --- HELPER 1: PARSE STATS STRING ---
    const parseStats = (statsStr) => {
        if (!statsStr) return {};
        const stats = {};
        statsStr.split(',').forEach(part => {
            const [key, value] = (part || '').split(':').map(s => s.trim());
            if (key && value) {
                let k = key.toUpperCase();
                // Standardize common keys for mapping
                if (k === 'ECONOMY' || k === 'ECON' || k === 'ECO') k = 'ECO';
                if (k === 'WICKETS' || k === 'WKTS') k = 'WKTS';
                stats[k] = value;
            }
        });
        return stats;
    };

    // --- HELPER 2: FILTER PLAYERS ---
    const getPlayersByRole = (roleType) => {
        if (!team?.players) return [];
        const normalizedRole = roleType.toLowerCase();
        
        return team.players.filter(p => {
            const pRole = p.role.toLowerCase();
            
            // Special Case: Batter section should EXCLUDE WK-Batters
            if (normalizedRole === 'batter') {
                return (pRole.includes('batter') || pRole.includes('batsman')) && !pRole.includes('wk');
            }
            
            // Others use inclusive match
            return pRole.includes(normalizedRole);
        });
    };

    const batters = getPlayersByRole('Batter');
    const bombers = getPlayersByRole('Bowler');
    const allRounders = getPlayersByRole('All-Rounder');
    const wks = getPlayersByRole('WK-Batter');

    // --- STAT COLUMN DEFINITIONS PER ROLE ---
    const batStatCols = [
        { key: 'RUNS', label: 'RUNS' },
        { key: 'AVG', label: 'BAT AVG' },
        { key: 'SR', label: 'BAT SR' },
    ];
    const bowlStatCols = [
        { key: 'OVERS', label: 'OVERS' },
        { key: 'WKTS', label: 'WKTS' },
        { key: 'BOWL_AVG', label: 'BOWL AVG' },
        { key: 'BOWL_SR', label: 'BOWL SR' },
        { key: 'ECO', label: 'ECO' },
    ];
    const arCols = [...batStatCols, ...bowlStatCols];

    // --- COMPONENT: ROLE TABLE ---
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
                                <th style={{ ...thStyle, textAlign: 'center' }}>Price</th>
                                {statColumns.map(col => (
                                    <th key={col.label} style={{ ...thStyle, textAlign: 'center' }}>{col.label}</th>
                                ))}
                                <th style={{ ...thStyle, textAlign: 'center', width: '60px' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {players.map((player, index) => {
                                const stats = parseStats(player.stats);
                                return (
                                    <tr key={index} style={index % 2 === 0 ? trEven : trOdd}>
                                        <td style={tdStyle}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                <img
                                                    src={player.photo}
                                                    alt={player.name}
                                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #444' }}
                                                    onError={(e) => { e.target.style.display = 'none'; }}
                                                />
                                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                    <div style={{ fontWeight: '700', color: 'white', lineHeight: 1.2 }}>{player.name}</div>
                                                    {player.flag && (
                                                        <img 
                                                            src={player.flag} 
                                                            alt={player.nationality} 
                                                            style={{ width: '18px', borderRadius: '2px' }}
                                                        />
                                                    )}
                                                </div>
                                                {player.role.includes('WK') && <span style={wkBadgeStyle}>WK</span>}
                                            </div>
                                        </td>
                                        <td style={{ ...tdStyle, color: '#4ade80', fontWeight: 'bold', textAlign: 'center', fontFamily: 'monospace' }}>
                                            ₹{player.soldPrice} L
                                        </td>

                                        {/* ROLE-SPECIFIC STATS COLUMNS */}
                                        {statColumns.map(col => (
                                            <td key={col.label} style={tdStat}>{stats[col.key] || '-'}</td>
                                        ))}

                                        {/* REMOVE BUTTON COLUMN */}
                                        <td style={{ ...tdStyle, textAlign: 'center' }}>
                                            <button 
                                                onClick={() => handleRemove(player)}
                                                style={{
                                                    background: 'rgba(239, 68, 68, 0.2)',
                                                    color: '#ef4444',
                                                    border: '1px solid rgba(239, 68, 68, 0.5)',
                                                    borderRadius: '4px',
                                                    padding: '4px 10px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem',
                                                    fontWeight: 'bold',
                                                }}
                                                title="Remove Player"
                                            >
                                                ✕
                                            </button>
                                        </td>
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
        <div style={pageContainer}>

            {/* --- HEADER --- */}
            <div style={{ ...headerStyle, background: team.color || '#333' }}>
                <div style={overlay}></div>
                <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                    <img src={team.logo} alt={team.name} style={logoStyle} onError={(e) => e.target.style.display = 'none'} />
                    <h1 style={titleStyle}>{team.name}</h1>
                    <div style={budgetBadge}>PURSE REMAINING: ₹{team.budget} L</div>
                </div>
            </div>

            {/* --- SQUAD SECTIONS --- */}
            <div style={squadContainer}>
                {!team.players || team.players.length === 0 ? (
                    <div style={emptyState}>
                        No players bought yet. Go to <Link to="/auction" style={{ color: '#ffd700' }}>Auction</Link>.
                    </div>
                ) : (
                    <>
                        <RoleTable title="🏏 BATTERS" players={batters} statColumns={batStatCols} />
                        <RoleTable title="🧤 WK-BATTERS" players={wks} statColumns={batStatCols} />
                        <RoleTable title="⚔️ ALL-ROUNDERS" players={allRounders} statColumns={arCols} />
                        <RoleTable title="⚾ BOWLERS" players={bombers} statColumns={bowlStatCols} />
                    </>
                )}
            </div>

            <div style={{ textAlign: 'center', marginTop: '40px' }}>
                <Link to="/teams" style={backButtonStyle}>← Back to Teams</Link>
            </div>
        </div>
    );
};

// --- STYLES ---

const pageContainer = { minHeight: 'calc(100vh - 76px)', background: 'transparent', color: 'white', paddingBottom: '40px' };
const loadingStyle = { height: 'calc(100vh - 76px)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--jl-accent)', fontSize: '2rem' };

const headerStyle = { position: 'relative', padding: '40px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderBottom: '2px solid var(--jl-border)', borderTop: '2px solid var(--jl-border)', overflow: 'hidden' };
const overlay = { position: 'absolute', inset: 0, background: 'radial-gradient(circle, transparent 25%, rgba(0,0,0,0.45) 100%)', zIndex: 1 };
const logoStyle = { width: '100px', height: '100px', objectFit: 'contain', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))', marginBottom: '10px' };
const titleStyle = { fontSize: '2.6rem', fontWeight: '900', fontFamily: 'var(--jl-font-display)', textTransform: 'uppercase', margin: '0', letterSpacing: '-0.02em', textShadow: '0 2px 10px rgba(0,0,0,0.5)' };
const budgetBadge = { marginTop: '15px', display: 'inline-block', background: 'var(--jl-accent)', color: '#000', padding: '8px 22px', borderRadius: '51px', border: '2px solid var(--jl-border)', boxShadow: '0 4px 0 var(--jl-border)', fontWeight: '800', fontSize: '1.05rem' };

const squadContainer = { maxWidth: '1100px', margin: '40px auto', padding: '0 20px' };
const emptyState = { textAlign: 'center', padding: '40px', background: 'var(--jl-card-bg)', border: '2px solid var(--jl-border)', borderRadius: '18px', color: 'var(--jl-surface)', fontSize: '1.2rem' };

const roleHeaderStyle = { color: 'var(--jl-accent)', borderLeft: '5px solid var(--jl-highlight)', paddingLeft: '15px', marginBottom: '15px', fontSize: '1.45rem', fontFamily: 'var(--jl-font-display)', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '-0.01em' };

// Table Styles
const tableWrapper = { borderRadius: '16px', border: '2px solid var(--jl-border)', background: 'var(--jl-card-bg)', backdropFilter: 'blur(14px)', boxShadow: '0 8px 0 var(--jl-border)', overflowX: 'auto' };
const tableStyle = { width: '100%', borderCollapse: 'collapse' };

const thStyle = { background: 'rgba(0,0,0,0.55)', padding: '12px 15px', textAlign: 'left', color: 'var(--jl-accent)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.5px', borderBottom: '1.5px solid var(--jl-border)', whiteSpace: 'nowrap' };
const tdStyle = { padding: '12px 15px', borderBottom: '1px solid rgba(255,255,255,0.05)', verticalAlign: 'middle', fontSize: '0.9rem', whiteSpace: 'nowrap' };
const tdStat = { ...tdStyle, color: '#ccc', fontFamily: 'monospace', fontSize: '0.85rem', textAlign: 'center' };

const trEven = { background: 'rgba(255,255,255,0.02)' };
const trOdd = { background: 'transparent' };

const wkBadgeStyle = {
    background: '#ffd700',
    color: '#000',
    fontSize: '0.65rem',
    fontWeight: '900',
    padding: '2px 5px',
    borderRadius: '4px',
    marginLeft: '5px'
};

const backButtonStyle = { display: 'inline-block', padding: '12px 26px', background: 'var(--jl-surface)', borderRadius: '51px', border: '2px solid var(--jl-border)', boxShadow: '0 4px 0 var(--jl-border)', color: '#000', fontWeight: 700, textDecoration: 'none', fontSize: '1rem', transition: 'all 0.2s' };

export default TeamDetail;