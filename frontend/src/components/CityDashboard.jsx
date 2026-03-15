import { useState, useCallback } from 'react';
import CityMapReal from './CityMapReal';
import AIInsightsPanel from './AIInsightsPanel';
import '../styles/CityDashboard.css';

const CityDashboard = () => {
  const [selectedZone, setSelectedZone] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [showApiInput, setShowApiInput] = useState(false);

  const handleZoneClick = useCallback((zone) => {
    setSelectedZone(prev => prev?.id === zone.id ? null : zone);
  }, []);

  return (
    <div className="dashboard-root">
      {/* Header */}
      <header className="dash-header">
        <div className="dash-logo">
          <span>🏙️</span>
          <span>SmartCity <span className="accent">AI Co-Pilot</span></span>
        </div>
        <div className="dash-center">
          <span className="live-pill">● LIVE</span>
          <span className="dash-subtitle">Urban Zone Intelligence Dashboard</span>
        </div>
        <div className="dash-header-right">
          <div className="hstat"><span>🌡️</span><span>28°C</span></div>
          <div className="hstat"><span>🚗</span><span>High Traffic</span></div>
          <button
            className={`api-key-btn ${apiKey ? 'api-set' : ''}`}
            onClick={() => setShowApiInput(v => !v)}
            title="Set Google Cloud API Key"
          >
            {apiKey ? '🔑 Key Set' : '🔑 Add Google Cloud Key'}
          </button>
          {showApiInput && (
            <div className="api-dropdown">
              <div className="api-dropdown-label">Google Cloud API Key</div>
              <input
                className="api-input"
                type="password"
                placeholder="AIza..."
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                autoFocus
              />
              <button className="api-save-btn" onClick={() => setShowApiInput(false)}>
                {apiKey ? '✓ Save' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Body */}
      <div className="dash-body">
        {/* Map */}
        <div className="map-col">
          <div className="panel-title">
            🗺️ City Zone Map
            <span className="panel-hint">Click a hexagonal zone for AI analysis</span>
          </div>
          <div className="map-wrapper">
            <CityMapReal selectedZone={selectedZone} onZoneClick={handleZoneClick} />
          </div>
        </div>

        {/* AI Insights */}
        <div className="stats-col">
          <div className="panel-title">🤖 AI Zone Analysis</div>
          <AIInsightsPanel
            selectedZone={selectedZone}
            apiKey={apiKey}
          />
        </div>
      </div>
    </div>
  );
};

export default CityDashboard;
