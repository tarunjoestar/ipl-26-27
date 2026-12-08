import { Link } from 'react-router-dom';

const TeamCard = ({ team }) => {
  return (
    <Link to={`/team/${team.id}`} style={{ textDecoration: 'none', width: '100%', maxWidth: '300px' }}>
      <div
        style={{
          position: 'relative',
          background: team.color || '#333',
          borderRadius: '20px',
          border: '2px solid var(--jl-border)',
          overflow: 'hidden',
          height: '330px',
          width: '100%',
          boxShadow: '0 8px 0 var(--jl-border)',
          transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.boxShadow = '0 14px 0 var(--jl-border)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 8px 0 var(--jl-border)';
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.12) 10%, transparent 10.5%)',
            backgroundSize: '20px 20px',
            opacity: 0.35,
            transform: 'rotate(45deg)',
          }}
        />

        <img
          src={team.logo}
          alt={team.name}
          style={{
            width: '150px',
            height: '150px',
            objectFit: 'contain',
            zIndex: 2,
            filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.35))',
            marginBottom: '16px',
          }}
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />

        <h2
          style={{
            color: 'white',
            textTransform: 'uppercase',
            fontSize: '1.45rem',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            textAlign: 'center',
            margin: '0 20px',
            zIndex: 2,
            fontFamily: 'var(--jl-font-display)',
            textShadow: '0 2px 4px rgba(0,0,0,0.55)',
          }}
        >
          {team.name}
        </h2>

        <div
          style={{
            marginTop: 'auto',
            width: '100%',
            background: 'rgba(12, 16, 10, 0.86)',
            backdropFilter: 'blur(6px)',
            padding: '14px 0',
            display: 'flex',
            justifyContent: 'space-around',
            zIndex: 2,
            borderTop: '2px solid var(--jl-border)',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <span style={{ display: 'block', color: 'var(--jl-accent)', fontSize: '0.75rem', fontWeight: 700 }}>
              PURSE
            </span>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.05rem' }}>₹{team.budget}L</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <span style={{ display: 'block', color: 'var(--jl-accent)', fontSize: '0.75rem', fontWeight: 700 }}>
              SQUAD
            </span>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.05rem' }}>
              {team.players ? team.players.length : 0}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TeamCard;
