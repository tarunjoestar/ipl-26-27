import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuction } from '../context/AuctionContext';

const SelectPlayers = () => {
    const { teamName } = useParams();
    const navigate = useNavigate();
    const { teams, loading } = useAuction();

    if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Loading...</div>;

    const decodedTeamName = decodeURIComponent(teamName);
    const team = teams.find(t => t.name === decodedTeamName);

    if (!team) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Team not found.</div>;

    // --- SELECTED PLAYERS ---
    const [selectedPlayers, setSelectedPlayers] = useState(() => {
        try {
            const stored = localStorage.getItem('ipl_match_players');
            const data = stored ? JSON.parse(stored) : {};
            const saved = data[decodedTeamName] || [];
            // Filter: only keep players that are actually in this team now
            const currentRoster = team?.players?.map(p => p.name) || [];
            return saved.filter(name => currentRoster.includes(name));
        } catch { return []; }
    });

    const [isLocked, setIsLocked] = useState(false);

    const togglePlayer = (playerName) => {
        if (isLocked) return;
        setSelectedPlayers(prev =>
            prev.includes(playerName)
                ? prev.filter(p => p !== playerName)
                : [...prev, playerName]
        );
    };

    const getSelectedPlayersData = () => {
        return team?.players?.filter(p => selectedPlayers.includes(p.name)) || [];
    };

    const getValidation = () => {
        const sel = getSelectedPlayersData();
        const counts = {
            total: sel.length,
            batter: 0,
            wk: 0,
            bowler: 0,
            ar: 0,
            overseas: 0
        };

        sel.forEach(p => {
            const r = p.role.toLowerCase();
            const nat = (p.nationality || '').toLowerCase();
            if (!nat.includes('india')) counts.overseas++;

            if (r.includes('wk')) { counts.wk++; counts.batter++; }
            else if (r.includes('all-rounder')) counts.ar++;
            else if (r.includes('bowler')) counts.bowler++;
            else if (r.includes('batter') || r.includes('batsman')) counts.batter++;
        });

        const errors = [];
        if (counts.total !== 7) errors.push(`Select exactly 7 players (Current: ${counts.total})`);
        if (counts.batter !== 3) errors.push(`Need exactly 3 Batters (Current: ${counts.batter})`);
        if (counts.wk !== 1) errors.push(`Need exactly 1 Wicket-keeper (Current: ${counts.wk})`);
        if (counts.bowler !== 2) errors.push(`Need exactly 2 Bowlers (Current: ${counts.bowler})`);
        if (counts.ar !== 2) errors.push(`Need exactly 2 All-Rounders (Current: ${counts.ar})`);
        if (counts.overseas > 2) errors.push(`Too many overseas players (Max: 2)`);

        return { isValid: errors.length === 0, errors, counts };
    };

    const validation = getValidation();

    const handleConfirm = () => {
        if (!validation.isValid) {
            alert(validation.errors[0]);
            return;
        }

        try {
            const stored = localStorage.getItem('ipl_match_players');
            const data = stored ? JSON.parse(stored) : {};
            data[decodedTeamName] = selectedPlayers;
            localStorage.setItem('ipl_match_players', JSON.stringify(data));
        } catch { /* ignore */ }

        setIsLocked(true);
        navigate('/matches');
    };

    // --- HELPERS ---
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

    const countByRole = (roleType) => {
        const rolePlayers = getPlayersByRole(roleType);
        return rolePlayers.filter(p => selectedPlayers.includes(p.name)).length;
    };

    if (!team) {
        return (
            <div style={pageContainer}>
                <div style={headerOverlay}></div>
                <div style={contentWrapper}>
                    <h1 style={{ color: 'white', textAlign: 'center' }}>Team not found: {decodedTeamName}</h1>
                    <button onClick={() => navigate('/matches')} style={backBtn}>← Back to Matches</button>
                </div>
            </div>
        );
    }

    // --- CONFIGURED COLUMNS ---
    const batCols = [
        { key: 'RUNS', label: 'RUNS' },
        { key: 'AVG', label: 'BAT AVG' },
        { key: 'SR', label: 'BAT SR' },
    ];
    const bowlCols = [
        { key: 'OVERS', label: 'OVERS' },
        { key: 'ECO', label: 'ECO' },
        { key: 'WKTS', label: 'WKTS' },
        { key: 'BOWL_AVG', label: 'BOWL AVG' },
        { key: 'BOWL_SR', label: 'BOWL SR' },
    ];

    const sections = [
        { title: 'BATTERS', role: 'Batter', icon: '🏏', cols: batCols },
        { title: 'WK-BATTERS', role: 'WK-Batter', icon: '🧤', cols: batCols },
        { title: 'BOWLERS', role: 'Bowler', icon: '⚾', cols: bowlCols },
        {
            title: 'ALL-ROUNDERS', role: 'All-Rounder', icon: '⚔️',
            cols: [...batCols, ...bowlCols]
        },
    ];

    return (
        <div style={pageContainer}>
            <div style={headerSection(team.color)}>
                <div style={headerOverlay}></div>

                {/* Top Nav Bar */}
                <div style={topNavBar}>
                    <button onClick={() => navigate('/matches')} style={navBackBtn}>← Back</button>
                    <button
                        onClick={handleConfirm}
                        style={{
                            ...navConfirmBtn,
                            opacity: validation.isValid ? 1 : 0.5,
                            cursor: validation.isValid ? 'pointer' : 'not-allowed'
                        }}
                        disabled={!validation.isValid}
                    >
                        ✓ CONFIRM PLAYING 7
                    </button>
                </div>

                {/* Team Info */}
                <div style={teamHeaderContent}>
                    <div style={logoCircle}>
                        <img src={team.logo} alt={team.name} style={logoImg} />
                    </div>
                    <h1 style={teamTitleBig}>{team.name}</h1>
                </div>
            </div>

            {/* Summary Bar */}
            <div className="jl-select-summary">
                <div className="jl-select-chips">
                    <div style={{ ...summaryChip, border: validation.counts.batter === 3 ? '1px solid #00e676' : '1px solid rgba(255,255,255,0.1)' }}>
                        <span>Batters</span><strong>{validation.counts.batter}/3 {validation.counts.wk > 0 && '(WK ✓)'}</strong>
                    </div>
                    <div style={{ ...summaryChip, border: validation.counts.bowler === 2 ? '1px solid #00e676' : '1px solid rgba(255,255,255,0.1)' }}>
                        <span>Bowlers</span><strong>{validation.counts.bowler}/2</strong>
                    </div>
                    <div style={{ ...summaryChip, border: validation.counts.ar === 2 ? '1px solid #00e676' : '1px solid rgba(255,255,255,0.1)' }}>
                        <span>All-Rounders</span><strong>{validation.counts.ar}/2</strong>
                    </div>
                    <div style={{ ...summaryChip, border: validation.counts.overseas <= 2 ? '1px solid #00e676' : '1px solid #f44336' }}>
                        <span>Overseas</span><strong>{validation.counts.overseas}/2</strong>
                    </div>
                </div>
                <div style={{ ...totalBox, background: validation.counts.total === 7 ? '#00e676' : '#f9a825' }}>
                    <span>PLAYING 7</span>
                    <strong>{validation.counts.total}/7</strong>
                </div>
            </div>

            {/* Error Messages */}
            {!validation.isValid && selectedPlayers.length > 0 && (
                <div style={validationErrorBox}>
                    <span style={{ color: '#f44336', fontWeight: 'bold' }}>⚠️ Requirements:</span>
                    <ul style={errorList}>
                        {validation.errors.map((err, i) => <li key={i}>{err}</li>)}
                    </ul>
                </div>
            )}

            {/* Player Sections */}
            <div style={contentWrapper}>
                {sections.map(section => {
                    const players = getPlayersByRole(section.role);
                    if (players.length === 0) return null;

                    return (
                        <div key={section.title} style={sectionContainer}>
                            <h2 style={sectionHeader}>
                                <span style={sectionLine}></span>
                                <span style={{ marginRight: '10px' }}>{section.icon}</span>
                                {section.title}
                            </h2>

                            <div style={tableWrapper}>
                                <table style={tableStyle}>
                                    <thead>
                                        <tr>
                                            <th style={{ ...thTh, width: '40px' }}></th> {/* Selection */}
                                            <th style={thTh}>Player</th>
                                            <th style={{ ...thTh, textAlign: 'center' }}>Price</th>
                                            {section.cols.map(c => (
                                                <th key={c.label} style={{ ...thTh, textAlign: 'center' }}>{c.label}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {players.map((player, idx) => {
                                            const isSelected = selectedPlayers.includes(player.name);
                                            const stats = parseStats(player.stats);
                                            return (
                                                <tr
                                                    key={idx}
                                                    style={playerRowStyle(isSelected)}
                                                    onClick={() => togglePlayer(player.name)}
                                                >
                                                    <td style={tdCheck}>
                                                        <div style={checkIndicator(isSelected)}>
                                                            {isSelected && '✓'}
                                                        </div>
                                                    </td>
                                                    <td style={tdPlayer}>
                                                        <div style={playerMainInfo}>
                                                            <div style={playerPhotoCircle}>
                                                                <img
                                                                    src={player.photo}
                                                                    alt={player.name}
                                                                    style={playerPhoto}
                                                                    onError={(e) => { e.target.style.display = 'none'; }}
                                                                />
                                                            </div>
                                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                <span style={playerNameText}>{player.name}</span>
                                                                {player.flag && (
                                                                    <img
                                                                        src={player.flag}
                                                                        alt={player.nationality}
                                                                        style={{ width: '18px', borderRadius: '2px', marginTop: '4px' }}
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={tdPrice}>₹{player.soldPrice || player.basePrice} L</td>
                                                    {section.cols.map(col => (
                                                        <td key={col.label} style={tdStat}>
                                                            {stats[col.key] || '-'}
                                                        </td>
                                                    ))}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// ==================== STYLES ====================

const pageContainer = {
    minHeight: 'calc(100vh - 76px)',
    background: 'transparent',
    color: 'white',
    paddingBottom: '40px',
    fontFamily: 'var(--jl-font-body)',
};

const headerSection = (color) => ({
    position: 'relative',
    height: '300px',
    background: color || 'var(--jl-bg-deep)',
    borderTop: '2px solid var(--jl-border)',
    borderBottom: '2px solid var(--jl-border)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
});

const headerOverlay = {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(circle, transparent 0%, rgba(10, 14, 26, 0.7) 100%)',
    zIndex: 1,
};

const topNavBar = {
    position: 'absolute',
    top: '20px',
    left: '20px',
    right: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
};

const teamHeaderContent = {
    position: 'relative',
    zIndex: 5,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
    marginTop: '40px',
};

const logoCircle = {
    width: '140px',
    height: '140px',
    borderRadius: '50%',
    background: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '15px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
};

const logoImg = { width: '85%', height: '85%', objectFit: 'contain' };

const teamTitleBig = {
    fontSize: 'clamp(1.8rem, 5vw, 3rem)',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    margin: 0,
    textAlign: 'center',
    padding: '0 16px',
    textShadow: '0 4px 10px rgba(0,0,0,0.5)',
};

const navBackBtn = {
    background: 'var(--jl-surface)',
    border: '2px solid var(--jl-border)',
    borderRadius: '51px',
    color: '#000',
    padding: '8px 20px',
    fontSize: '0.9rem',
    fontWeight: '800',
    cursor: 'pointer',
    boxShadow: '0 4px 0 var(--jl-border)',
};

const navConfirmBtn = {
    background: 'var(--jl-highlight)',
    border: '2px solid var(--jl-border)',
    borderRadius: '51px',
    color: '#000',
    padding: '10px 24px',
    fontSize: '0.95rem',
    fontWeight: '800',
    cursor: 'pointer',
    boxShadow: '0 4px 0 var(--jl-border)',
};

const summaryBar = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 40px',
    background: 'var(--jl-card-bg)',
    backdropFilter: 'blur(12px)',
    borderBottom: '2px solid var(--jl-border)',
};

const summaryChips = { display: 'flex', gap: '15px' };

const summaryChip = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '6px',
    padding: '10px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    minWidth: '100px',
};

const totalBox = {
    background: '#f9a825',
    color: '#000',
    padding: '10px 25px',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    fontWeight: '900',
};

const contentWrapper = { maxWidth: '1100px', margin: '30px auto', padding: '0 20px' };

const sectionContainer = { marginBottom: '40px' };

const sectionHeader = {
    display: 'flex',
    alignItems: 'center',
    fontSize: '1.4rem',
    fontWeight: '900',
    letterSpacing: '2px',
    color: '#ffd700',
    marginBottom: '20px',
};

const sectionLine = {
    width: '4px',
    height: '24px',
    background: '#ffd700',
    marginRight: '15px',
};

const tableWrapper = {
    overflowX: 'auto',
    borderRadius: '16px',
    border: '2px solid var(--jl-border)',
    background: 'var(--jl-card-bg)',
    backdropFilter: 'blur(12px)',
    boxShadow: '0 8px 0 var(--jl-border)',
};

const tableStyle = { width: '100%', borderCollapse: 'collapse', minWidth: '800px' };

const thTh = {
    background: 'rgba(255,255,255,0.03)',
    padding: '12px 15px',
    textAlign: 'left',
    color: 'rgba(255,255,255,0.4)',
    fontSize: '0.7rem',
    fontWeight: '800',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    borderBottom: '1px solid rgba(255,255,255,0.05)'
};

const playerRowStyle = (selected) => ({
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    cursor: 'pointer',
    background: selected ? 'rgba(0, 230, 118, 0.05)' : 'transparent',
    transition: 'all 0.2s',
});

const tdCheck = { padding: '12px 15px', width: '40px' };
const tdPlayer = { padding: '12px 15px' };
const tdPrice = { padding: '12px 15px', textAlign: 'center', color: '#00e676', fontWeight: '800', fontSize: '0.9rem' };
const tdStat = { padding: '12px 15px', textAlign: 'center', color: '#ccc', fontSize: '0.9rem', fontWeight: '500', fontFamily: 'monospace' };

const playerMainInfo = { display: 'flex', alignItems: 'center', gap: '15px' };

const checkIndicator = (selected) => ({
    width: '24px',
    height: '24px',
    borderRadius: '4px',
    border: selected ? 'none' : '2px solid rgba(255,255,255,0.2)',
    background: selected ? '#00e676' : 'transparent',
    color: '#000',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '900',
});

const playerPhotoCircle = {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
};

const playerPhoto = { width: '100%', height: '100%', objectFit: 'cover' };

const playerNameText = { fontSize: '1rem', fontWeight: '700', color: 'white' };

const backBtn = { padding: '10px 20px', background: '#333', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '20px' };

const validationErrorBox = {
    maxWidth: '1100px',
    margin: '20px auto 0',
    padding: '15px 25px',
    background: 'rgba(244, 67, 54, 0.1)',
    border: '1px solid rgba(244, 67, 54, 0.3)',
    borderRadius: '8px',
};

const errorList = {
    margin: '10px 0 0 0',
    paddingLeft: '20px',
    fontSize: '0.85rem',
    color: '#ff8a80',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
};

export default SelectPlayers;
