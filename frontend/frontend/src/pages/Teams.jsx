import { useAuction } from '../context/AuctionContext';
import TeamCard from '../components/TeamCard';

const Teams = () => {
  const { teams, loading } = useAuction();

  if (loading) {
    return (
      <div style={{ color: 'var(--jl-accent)', textAlign: 'center', marginTop: '100px', fontSize: '1.5rem' }}>
        Loading teams...
      </div>
    );
  }

  if (!teams || teams.length === 0) {
    return (
      <div style={{ color: 'var(--jl-accent)', textAlign: 'center', marginTop: '100px', fontSize: '1.5rem' }}>
        No teams configured.
      </div>
    );
  }

  return (
    <div
      style={{
        padding: '30px 20px 60px',
        minHeight: 'calc(100vh - 76px)',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <span className="jl-bracket-tag">[ 10 Franchises • Season 2027 ]</span>
        <h1
          style={{
            color: 'var(--jl-accent)',
            fontFamily: 'var(--jl-font-display)',
            fontSize: 'clamp(2.4rem, 5vw, 4rem)',
            fontWeight: 900,
            margin: '4px 0 0',
            textTransform: 'uppercase',
            letterSpacing: '-0.03em',
            WebkitTextStroke: '1.5px var(--jl-border)',
          }}
        >
          Participating Teams
        </h1>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '34px',
          maxWidth: '1080px',
          margin: '0 auto',
        }}
      >
        {teams.map((team) => (
          <TeamCard key={team.id} team={team} />
        ))}
      </div>
    </div>
  );
};

export default Teams;
