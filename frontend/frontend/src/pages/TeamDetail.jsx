import { useParams, Link } from 'react-router-dom';
import { useAuction } from '../context/AuctionContext';

const TeamDetail = () => {
    const { id } = useParams();
    const { teams } = useAuction();

    const team = teams?.find(t => t.id === id);

    if (!team) return <div style={loadingStyle}>Team Not Found</div>;

    // --- HELPER 1: PARSE STATS STRING ---
    // Converts "AVG: 50.5, SR: 135" -> { AVG: "50.5", SR: "135" }
    const parseStats = (statsStr) => {
        if (!statsStr) return {};
        const stats = {};
        statsStr.split(',').forEach(part => {
            const [key, value] = part.split(':').map(s => s.trim());
            if (key && value) stats[key.toUpperCase()] = value;
        });
        return stats;
    };

    // --- HELPER 2: FILTER PLAYERS ---
    const getPlayersByRole = (roleType) => {
        return team.players ? team.players.filter(p => p.role.toLowerCase().includes(roleType.toLowerCase())) : [];
    };

    const batsmen = getPlayersByRole('Batsman');
    const bowlers = getPlayersByRole('Bowler');
    const allRounders = getPlayersByRole('All-Rounder');
    const wks = getPlayersByRole('WK-Batter');

    // --- STAT COLUMN DEFINITIONS PER ROLE ---
    const batStatCols = [
        { key: 'RUNS', label: 'RUNS' },
        { key: 'AVG', label: 'AVG' },
        { key: 'SR', label: 'SR' },
    ];
    const bowlStatCols = [
        { key: 'WKTS', label: 'WKTS' },
        { key: 'AVG', label: 'AVG' },
        { key: 'SR', label: 'SR' },
        { key: 'ECO', label: 'ECO' },
        { key: 'OVERS', label: 'OVERS' },
    ];
    const arBatCols = [
        { key: 'RUNS', label: 'BAT RUNS' },
        { key: 'AVG', label: 'BAT AVG' },
        { key: 'SR', label: 'BAT SR' },
    ];
    const arBowlCols = [
        { key: 'WKTS', label: 'BOWL WKTS' },
        { key: 'ECO', label: 'BOWL ECO' },
        { key: 'SR', label: 'BOWL SR' },
    ];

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
                                <th style={{ ...thStyle, width: '40%' }}>Player</th>
                                <th style={thStyle}>Price</th>
                                {statColumns.map(col => (
                                    <th key={col.label} style={thStyle}>{col.label}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {players.map((player, index) => {
                                const stats = parseStats(player.stats);
                                return (
                                    <tr key={index} style={index % 2 === 0 ? trEven : trOdd}>
                                        <td style={tdStyle}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <img
                                                    src={`/players/${player.id}.png`}
                                                    onError={(e) => e.target.src = 'https://via.placeholder.com/40?text=P'}
                                                    alt={player.name}
                                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #555' }}
                                                />
                                                <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{player.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ ...tdStyle, color: '#4ade80', fontWeight: 'bold' }}>
                                            ₹{player.soldPrice} L
                                        </td>

                                        {/* ROLE-SPECIFIC STATS COLUMNS */}
                                        {statColumns.map(col => (
                                            <td key={col.label} style={tdStat}>{stats[col.key] || '-'}</td>
                                        ))}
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
                        <RoleTable title="🏏 BATTERS" players={batsmen} statColumns={batStatCols} />
                        <RoleTable title="🧤 WK-BATTERS" players={wks} statColumns={batStatCols} />
                        <RoleTable title="⚔️ ALL-ROUNDERS" players={allRounders} statColumns={[...arBatCols, ...arBowlCols]} />
                        <RoleTable title="⚾ BOWLERS" players={bowlers} statColumns={bowlStatCols} />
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

const pageContainer = { minHeight: 'calc(100vh - 90px)', background: '#0f172a', color: 'white', paddingBottom: '40px' };
const loadingStyle = { height: 'calc(100vh - 90px)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '2rem' };

const headerStyle = { position: 'relative', padding: '40px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', overflow: 'hidden' };
const overlay = { position: 'absolute', inset: 0, background: 'radial-gradient(circle, transparent 20%, #0f172a 100%)', zIndex: 1 };
const logoStyle = { width: '100px', height: '100px', objectFit: 'contain', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))', marginBottom: '10px' };
const titleStyle = { fontSize: '2.5rem', fontWeight: '900', textTransform: 'uppercase', margin: '0', textShadow: '0 2px 10px rgba(0,0,0,0.5)' };
const budgetBadge = { marginTop: '15px', display: 'inline-block', background: 'rgba(0,0,0,0.6)', padding: '8px 20px', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.3)', fontWeight: 'bold', fontSize: '1.1rem' };

const squadContainer = { maxWidth: '1100px', margin: '40px auto', padding: '0 20px' };
const emptyState = { textAlign: 'center', padding: '40px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', color: '#888', fontSize: '1.2rem' };

const roleHeaderStyle = { color: '#ffd700', borderLeft: '4px solid #ffd700', paddingLeft: '15px', marginBottom: '15px', fontSize: '1.3rem', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '1px' };

// Table Styles
const tableWrapper = { overflowX: 'auto', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(20, 30, 48, 0.6)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', minWidth: '600px' };

const thStyle = { background: '#1e293b', padding: '15px', textAlign: 'left', color: '#94a3b8', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px', borderBottom: '1px solid rgba(255,255,255,0.1)' };
const tdStyle = { padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)', verticalAlign: 'middle', fontSize: '0.95rem' };
const tdStat = { ...tdStyle, color: '#ccc', fontFamily: 'monospace', fontSize: '1rem' };

const trEven = { background: 'rgba(255,255,255,0.02)' };
const trOdd = { background: 'transparent' };

const backButtonStyle = { display: 'inline-block', padding: '10px 20px', background: 'rgba(255,255,255,0.1)', borderRadius: '30px', color: '#aaa', textDecoration: 'none', fontSize: '1rem', transition: 'all 0.3s' };

export default TeamDetail;