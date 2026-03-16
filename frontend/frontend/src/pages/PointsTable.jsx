import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuction } from '../context/AuctionContext';

const PointsTable = () => {
    const { teams } = useAuction();
    const navigate = useNavigate();

    // Read match results from localStorage
    const [matchResults, setMatchResults] = useState({});

    useEffect(() => {
        try {
            const stored = localStorage.getItem('ipl_match_results');
            if (stored) setMatchResults(JSON.parse(stored));
        } catch { /* ignore */ }
    }, []);

    // Check if all Criteria 1 matches are done
    const leagueMatchKeys = ['M1', 'M2', 'M3', 'M4', 'M5'];
    const allLeagueDone = leagueMatchKeys.every(key => matchResults[key]);

    // Calculate standings based on Phase 4 logic
    const calculateStandings = () => {
        const standings = {};

        // Initialize all teams
        teams.forEach(t => {
            standings[t.name] = {
                name: t.name,
                points: 0,
                margin: 0,
                played: false,
                leagueMatchIdx: 999, // default last
                leagueRank: 999,      // calculated below
            };
        });

        // 1. Process Criteria 1 (M1-M5) for margins and match order
        leagueMatchKeys.forEach((key, idx) => {
            const result = matchResults[key];
            if (!result) return;

            const { teamA, teamB, winner, margin } = result;
            const marginVal = parseFloat(margin) || 0;

            if (standings[winner]) {
                standings[winner].margin = marginVal;
                standings[winner].played = true;
                standings[winner].leagueMatchIdx = idx;
                standings[winner].points = 2; // All league winners get 2 points
            }

            const loser = winner === teamA ? teamB : teamA;
            if (standings[loser]) {
                standings[loser].margin = -marginVal;
                standings[loser].played = true;
                standings[loser].leagueMatchIdx = idx;
            }
        });

        // 2. Calculate League Stage Rank (Tie-breaker for overall rank)
        const leagueRanked = Object.values(standings).sort((a, b) => {
            if (b.margin !== a.margin) return b.margin - a.margin;
            return a.leagueMatchIdx - b.leagueMatchIdx;
        });
        leagueRanked.forEach((team, i) => {
            standings[team.name].leagueRank = i + 1;
        });

        // 3. Add Playoff Bonus Points
        const addBonus = (matchKey, winnerPts, loserPts = 0) => {
            const res = matchResults[matchKey];
            if (!res) return;
            const { teamA, teamB, winner } = res;
            if (standings[winner]) standings[winner].points += winnerPts;
            const loser = (winner === teamA) ? teamB : teamA;
            if (standings[loser] && loserPts > 0) standings[loser].points += loserPts;
        };

        addBonus('Qualifier 1', 2, 1);
        addBonus('Eliminator', 0.5);
        addBonus('Knockout', 0.5);
        addBonus('Qualifier 2', 1);
        addBonus('Grand Final', 1);

        // 4. Overall Ranking Sorting
        // Primary: Total Points (desc), Secondary: League Stage Rank (asc)
        return Object.values(standings)
            .sort((a, b) => {
                if (b.points !== a.points) return b.points - a.points;
                return a.leagueRank - b.leagueRank;
            });
    };

    const standings = calculateStandings();

    return (
        <div style={pageContainer}>
            {/* Background overlay */}
            <div style={overlay}></div>

            {/* Content */}
            <div style={contentWrapper}>
                {/* Back button */}
                <button
                    onClick={() => navigate(-1)}
                    style={{
                        position: 'absolute',
                        top: '15px',
                        left: '15px',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '6px',
                        color: '#fff',
                        padding: '8px 16px',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        zIndex: 20,
                        letterSpacing: '0.5px',
                    }}
                >
                    ← BACK
                </button>

                {/* Title */}
                <h1 style={titleStyle}>
                    POINTS TABLE
                </h1>

                {/* Table */}
                <div style={tableWrapper}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={{ ...thStyle, width: '60px' }}>Pos</th>
                                <th style={{ ...thStyle, textAlign: 'left', paddingLeft: '20px' }}>TEAM</th>
                                <th style={{ ...thStyle, width: '100px' }}>PTS</th>
                                <th style={{ ...thStyle, width: '120px' }}>MARGIN</th>
                            </tr>
                        </thead>
                        <tbody>
                            {standings.map((team, index) => {
                                const isQualified = index < 5 && allLeagueDone;
                                const hasPlayed = team.played;
                                return (
                                    <tr
                                        key={team.name}
                                        style={{
                                            ...trStyle,
                                            background: isQualified
                                                ? `rgba(0, 200, 83, ${0.15 - index * 0.02})`
                                                : 'rgba(255, 255, 255, 0.03)',
                                            borderLeft: isQualified ? '4px solid #00c853' : '4px solid transparent',
                                        }}
                                    >
                                        <td style={{ ...tdStyle, fontWeight: '800', color: isQualified ? '#00e676' : '#888' }}>
                                            {index + 1}
                                        </td>
                                        <td style={{ ...tdStyle, textAlign: 'left', paddingLeft: '20px', fontWeight: '700' }}>
                                            {team.name}
                                        </td>
                                        <td style={{
                                            ...tdStyle,
                                            fontWeight: '900',
                                            fontSize: '1.1rem',
                                            color: team.points > 0 ? '#ffd700' : '#666',
                                        }}>
                                            {team.points}
                                        </td>
                                        <td style={{
                                            ...tdStyle,
                                            fontWeight: '700',
                                            color: hasPlayed
                                                ? (team.margin > 0 ? '#00e676' : team.margin < 0 ? '#ef5350' : '#888')
                                                : '#666',
                                        }}>
                                            {hasPlayed
                                                ? (team.margin > 0 ? '+' : '') + team.margin.toFixed(2)
                                                : '—'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Legend */}
                <div style={legendStyle}>
                    {allLeagueDone && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '12px', height: '12px', background: '#00c853', borderRadius: '2px', display: 'inline-block' }}></span>
                            Qualifies for Playoffs (Top 5)
                        </span>
                    )}
                    {!allLeagueDone && (
                        <span style={{ color: 'rgba(255,255,255,0.4)' }}>
                            Complete all 5 league matches to see playoff qualifiers
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

// ==================== STYLES ====================

const pageContainer = {
    position: 'relative',
    minHeight: 'calc(100vh - 90px)',
    width: '100%',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
};

const overlay = {
    position: 'absolute',
    top: 0, left: 0, width: '100%', height: '100%',
    background: 'linear-gradient(180deg, rgba(10, 20, 60, 0.85) 0%, rgba(5, 10, 40, 0.95) 100%)',
    zIndex: 0,
};

const contentWrapper = {
    position: 'relative',
    zIndex: 1,
    padding: '30px 40px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    flex: 1,
};

const titleStyle = {
    textAlign: 'center',
    fontSize: '2.8rem',
    fontWeight: '900',
    letterSpacing: '4px',
    textTransform: 'uppercase',
    margin: '0',
    color: '#ffcc00',
    textShadow: '0 0 20px rgba(255, 204, 0, 0.6)',
    fontFamily: "'Segoe UI', 'Impact', sans-serif",
};

const subtitleStyle = {
    textAlign: 'center',
    fontSize: '1rem',
    color: 'rgba(255, 255, 255, 0.5)',
    letterSpacing: '2px',
    margin: '0 0 15px 0',
    fontWeight: '500',
};

const tableWrapper = {
    width: '100%',
    maxWidth: '700px',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 60px rgba(0, 100, 255, 0.1)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
};

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    background: 'rgba(15, 23, 42, 0.9)',
};

const thStyle = {
    padding: '14px 12px',
    textAlign: 'center',
    fontSize: '0.8rem',
    fontWeight: '800',
    letterSpacing: '2px',
    color: 'rgba(255, 255, 255, 0.7)',
    textTransform: 'uppercase',
    background: 'linear-gradient(180deg, rgba(30, 60, 114, 0.9), rgba(20, 40, 80, 0.9))',
    borderBottom: '2px solid rgba(255, 204, 0, 0.3)',
};

const trStyle = {
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    transition: 'background 0.2s ease',
};

const tdStyle = {
    padding: '14px 12px',
    textAlign: 'center',
    fontSize: '0.95rem',
    color: 'rgba(255, 255, 255, 0.85)',
};

const legendStyle = {
    marginTop: '15px',
    fontSize: '0.8rem',
    color: 'rgba(255, 255, 255, 0.5)',
    letterSpacing: '1px',
};

export default PointsTable;
