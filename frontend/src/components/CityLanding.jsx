import '../styles/CityLanding.css';

const CityLanding = ({ onStart }) => {
  return (
    <div className="city-landing-container">
      {/* Animated CSS City Background */}
      <div className="city-bg">
        <div className="stars" />
        <div className="stars2" />

        <div className="skyline">
          <div className="building b1"><div className="windows"><span/><span/><span/><span/><span/><span/></div></div>
          <div className="building b2"><div className="windows"><span/><span/><span/><span/></div></div>
          <div className="building b3"><div className="windows"><span/><span/><span/><span/><span/><span/><span/><span/></div></div>
          <div className="building b4"><div className="windows"><span/><span/><span/></div></div>
          <div className="building b5"><div className="windows"><span/><span/><span/><span/><span/></div></div>
          <div className="building b6"><div className="windows"><span/><span/><span/><span/><span/><span/><span/></div></div>
          <div className="building b7"><div className="windows"><span/><span/><span/><span/></div></div>
          <div className="building b8"><div className="windows"><span/><span/><span/><span/><span/></div></div>
          <div className="building b9"><div className="windows"><span/><span/><span/></div></div>
          <div className="building b10"><div className="windows"><span/><span/><span/><span/><span/><span/></div></div>
        </div>

        <div className="ground">
          <div className="road">
            <div className="road-line" />
            <div className="car car1" />
            <div className="car car2" />
            <div className="car car3" />
          </div>
        </div>

        <div className="glow-orb orb1" />
        <div className="glow-orb orb2" />
      </div>

      {/* Overlay UI */}
      <div className="overlay-ui">
        <div className="badge">🏙️ AI URBAN CO-PILOT</div>
        <h1 className="hero-text">Start Building Your<br />City Smartly</h1>
        <p className="sub-text">AI-powered urban planning simulator</p>
        <button className="start-btn" onClick={onStart}>
          <span className="btn-icon">▶</span>
          Start Planning
        </button>
        <div className="feature-tags">
          <span>🗺️ Zone Analysis</span>
          <span>🚗 Traffic Simulation</span>
          <span>🤖 AI Insights</span>
        </div>
      </div>
    </div>
  );
};

export default CityLanding;
