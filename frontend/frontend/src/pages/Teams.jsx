import { useAuction } from '../context/AuctionContext';
import TeamCard from '../components/TeamCard';

const Teams = () => {
    const { teams, loading } = useAuction();

    if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Loading teams...</div>;

    if (!teams || teams.length === 0) return <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>No teams configured.</div>;

    return (
        <div style={{ 
            padding: '40px 20px', 
            minHeight: 'calc(100vh - 90px)', 
            background: 'rgba(15, 23, 42, 0.85)' // GLASS OVERLAY
        }}>
            <h1 style={{ 
                textAlign: 'center', color: '#fff', fontSize: '3rem', margin: '0 0 40px 0', 
                textShadow: '0 0 10px #00c6ff', textTransform: 'uppercase' 
            }}>
                Participating Teams
            </h1>
            
            <div style={{ 
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center', // Centers the last item
                gap: '50px',
                maxWidth: '1050px', // Forces 3 cards per row (300*3 + gaps)
                margin: '0 auto'
            }}>
                {teams.map(team => <TeamCard key={team.id} team={team} />)}
            </div>
        </div>
    );
};

export default Teams;