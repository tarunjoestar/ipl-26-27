const Rules = () => {
    return (
        <div style={{ 
            minHeight: 'calc(100vh - 70px)', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            background: 'rgba(15, 23, 42, 0.85)', // GLASS OVERLAY
            padding: '40px'
        }}>
            <div style={{
                maxWidth: '800px',
                background: 'rgba(0, 0, 0, 0.6)',
                padding: '40px',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                color: '#ddd'
            }}>
                <h1 style={{ textAlign: 'center', color: '#ffcc00', marginBottom: '30px' }}>AUCTION RULES</h1>
                
                <ul style={{ lineHeight: '2', fontSize: '1.1rem', listStyleType: 'square', paddingLeft: '20px' }}>
                    <li>Each team has a total purse of <strong>₹60 Crores (6000 Lakhs)</strong>.</li>
                    <li>Once a bid is confirmed, it <strong>cannot be undone</strong>.</li>
                    <li>Teams must purchase a minimum of <strong>15 players</strong>.</li>
                    <li>If a team runs out of budget, they cannot participate in further bidding.</li>
                    <li>The <strong>Chairman's decision</strong> is final in case of any disputes.</li>
                    <li>Unsold players will be brought back in the <strong>Accelerated Auction</strong> phase.</li>
                </ul>
                
                <div style={{ textAlign: 'center', marginTop: '40px', fontSize: '0.9rem', color: '#888' }}>
                    © SASTRA E-CELL 2026
                </div>
            </div>
        </div>
    );
};

export default Rules;