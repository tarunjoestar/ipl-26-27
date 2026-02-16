import { Link } from 'react-router-dom';

const TeamCard = ({ team }) => {
  return (
    <Link to={`/team/${team.id}`} style={{ textDecoration: 'none' }}>
      <div 
        style={{
          position: 'relative',
          background: team.color || '#333',
          borderRadius: '20px',
          overflow: 'hidden',
          // --- ORIGINAL LARGE DIMENSIONS ---
          height: '330px', 
          width: '300px', 
          // -------------------------------
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-10px)';
          e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.3)';
        }}
      >
        <div style={{
          position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.1) 10%, transparent 10.5%)',
          backgroundSize: '20px 20px', opacity: 0.3, transform: 'rotate(45deg)'
        }}></div>

        {/* ORIGINAL LOGO SIZE */}
        <img 
          src={team.logo} 
          alt={team.name}
          style={{
            width: '160px', 
            height: '160px',
            objectFit: 'contain',
            zIndex: 2,
            filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.3))',
            marginBottom: '20px'
          }}
          onError={(e) => { e.target.style.display = 'none'; }} 
        />

        <h2 style={{
          color: 'white',
          textTransform: 'uppercase',
          fontSize: '1.5rem',
          textAlign: 'center',
          margin: '0 20px',
          zIndex: 2,
          fontFamily: "'Segoe UI', sans-serif",
          textShadow: '0 2px 4px rgba(0,0,0,0.5)'
        }}>
          {team.name}
        </h2>

        <div style={{
          marginTop: 'auto',
          width: '100%',
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(5px)',
          padding: '15px 0',
          display: 'flex',
          justifyContent: 'space-around',
          zIndex: 2,
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <span style={{ display: 'block', color: '#ccc', fontSize: '0.8rem' }}>PURSE</span>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>₹{team.budget}L</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <span style={{ display: 'block', color: '#ccc', fontSize: '0.8rem' }}>SQUAD</span>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>{team.players ? team.players.length : 0}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TeamCard;