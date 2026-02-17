import { useState, useEffect } from 'react';
import { useAuction } from '../context/AuctionContext';

const PointsTable = () => {
    const { teams } = useAuction();

    // Read match results from localStorage
    const [matchResults, setMatchResults] = useState({});

    useEffect(() => {
        try {
            const stored = localStorage.getItem('ipl_match_results');
            if (stored) setMatchResults(JSON.parse(stored));
        } catch { /* ignore */ }
    }, []);

    // Calculate standings from Criteria 1 matches only (league stage)
    const calculateStandings = () => {
        const standings = {};

        // Initialize all teams
        teams.forEach(t => {
            standings[t.name] = {
                name: t.name,
                played: 0,
                won: 0,
                lost: 0,
                points: 0,
            };
        });

        // Process only Criteria 1 matches (M1-M5)
        const leagueMatchKeys = ['M1', 'M2', 'M3', 'M4', 'M5'];
        leagueMatchKeys.forEach(key => {
            const result = matchResults[key];
            if (!result) return;

            const { teamA, teamB, winner } = result;
            const loser = winner === teamA ? teamB : teamA;

            if (standings[teamA]) {
                standings[teamA].played += 1;
            }
            if (standings[teamB]) {
                standings[teamB].played += 1;
            }
            if (standings[winner]) {
                standings[winner].won += 1;
                standings[winner].points += 2;
            }
            if (standings[loser]) {
                standings[loser].lost += 1;
            }
        });

        // Sort: by points desc, then wins desc, then name asc
        return Object.values(standings)
            .filter(s => s.played > 0 || teams.length <= 10) // show all teams
            .sort((a, b) => {
                if (b.points !== a.points) return b.points - a.points;
                if (b.won !== a.won) return b.won - a.won;
                return a.name.localeCompare(b.name);
            });
    };

    const standings = calculateStandings();

    return (
        <div style={pageContainer}>
            {/* Background overlay */}
            <div style={overlay}></div>

            {/* Content */}
            <div style={contentWrapper}>
                {/* Title */}
                <h1 style={titleStyle}>
                    POINTS TABLE
                </h1>
                <p style={subtitleStyle}>IPL 2026 — League Stage Standings</p>

                {/* Table */}
                <div style={tableWrapper}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={{ ...thStyle, width: '60px' }}>#</th>
                                <th style={{ ...thStyle, textAlign: 'left', paddingLeft: '20px' }}>TEAM</th>
                                <th style={thStyle}>P</th>
                                <th style={thStyle}>W</th>
                                <th style={thStyle}>L</th>
                                <th style={{ ...thStyle, width: '100px' }}>PTS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {standings.map((team, index) => {
                                const isQualified = index < 5;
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
                                        <td style={tdStyle}>{team.played}</td>
                                        <td style={{ ...tdStyle, color: '#4caf50', fontWeight: '700' }}>{team.won}</td>
                                        <td style={{ ...tdStyle, color: '#ef5350', fontWeight: '700' }}>{team.lost}</td>
                                        <td style={{
                                            ...tdStyle,
                                            fontWeight: '900',
                                            fontSize: '1.1rem',
                                            color: team.points > 0 ? '#ffd700' : '#666',
                                        }}>
                                            {team.points}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Legend */}
                <div style={legendStyle}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '12px', height: '12px', background: '#00c853', borderRadius: '2px', display: 'inline-block' }}></span>
                        Qualifies for Playoffs (Top 5)
                    </span>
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
    maxWidth: '800px',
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
