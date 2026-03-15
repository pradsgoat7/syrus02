import { useState } from 'react';
import '../styles/SimulationPanel.css';

const SimulationPanel = ({ params, onChange, selectedZone, apiKey }) => {
  const [runLoading, setRunLoading] = useState(false);
  const [simResult, setSimResult] = useState('');
  const [simError, setSimError] = useState('');

  const update = (key, value) => onChange(prev => ({ ...prev, [key]: Number(value) }));

  const runSimulation = async () => {
    if (!apiKey) {
      setSimError('Please enter your OpenAI API key using the 🔑 button in the header.');
      return;
    }
    setRunLoading(true);
    setSimResult('');
    setSimError('');

    const zoneCtx = selectedZone
      ? `The user is focused on the ${selectedZone.label} zone.`
      : 'No specific zone selected — give a city-wide analysis.';

    const prompt = `You are an AI urban planning expert running a city simulation. ${zoneCtx}
Simulation parameters just changed:
- Number of vehicles on roads: ${params.cars}
- City population: ${params.population.toLocaleString()}
- Building density (1–10): ${params.density}

Traffic status: ${params.cars > 350 ? 'CRITICAL — severe congestion' : params.cars > 200 ? 'MODERATE — building up' : 'NORMAL — flowing freely'}

Provide a concise simulation report with:
1. 🚦 Traffic Impact — what does adding/removing vehicles do to flow?
2. 🏙️ Urban Pressure — how does this population & density combination stress infrastructure?
3. 💡 Smart Recommendation — one specific, actionable policy suggestion.
Keep each point to 2-3 sentences. Be direct and data-specific.`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          stream: true,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 400,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || `HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(l => l.startsWith('data: '));
        for (const line of lines) {
          const data = line.slice(6);
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data);
            const token = parsed.choices?.[0]?.delta?.content || '';
            setSimResult(prev => prev + token);
          } catch {/* skip */}
        }
      }
    } catch (err) {
      setSimError(`Error: ${err.message}`);
    } finally {
      setRunLoading(false);
    }
  };

  const congestionPct = Math.min(100, (params.cars / 500) * 100);
  const congestionColor = congestionPct > 70 ? '#ef4444' : congestionPct > 40 ? '#f59e0b' : '#22c55e';

  return (
    <div className="sim-panel">
      <div className="sim-controls">
        {/* Cars slider */}
        <div className="sim-control">
          <div className="sim-control-header">
            <label>🚗 Vehicles on Road</label>
            <span className="sim-val">{params.cars}</span>
          </div>
          <input
            type="range" min="0" max="500" step="5"
            value={params.cars}
            onChange={e => update('cars', e.target.value)}
            className="sim-slider cars-slider"
          />
          <div className="sim-scale"><span>0</span><span>250</span><span>500</span></div>
        </div>

        {/* Population slider */}
        <div className="sim-control">
          <div className="sim-control-header">
            <label>👥 Population</label>
            <span className="sim-val">{(params.population / 1000).toFixed(0)}K</span>
          </div>
          <input
            type="range" min="10000" max="500000" step="5000"
            value={params.population}
            onChange={e => update('population', e.target.value)}
            className="sim-slider pop-slider"
          />
          <div className="sim-scale"><span>10K</span><span>255K</span><span>500K</span></div>
        </div>

        {/* Building Density slider */}
        <div className="sim-control">
          <div className="sim-control-header">
            <label>🏗️ Building Density</label>
            <span className="sim-val">{params.density}/10</span>
          </div>
          <input
            type="range" min="1" max="10" step="1"
            value={params.density}
            onChange={e => update('density', e.target.value)}
            className="sim-slider density-slider"
          />
          <div className="sim-scale"><span>Sparse</span><span>Medium</span><span>Dense</span></div>
        </div>

        {/* Traffic indicator */}
        <div className="sim-traffic">
          <div className="sim-control-header">
            <label>🚦 Congestion Level</label>
            <span className="sim-val" style={{ color: congestionColor }}>
              {congestionPct > 70 ? 'HIGH' : congestionPct > 40 ? 'MED' : 'LOW'}
            </span>
          </div>
          <div className="congestion-bar-bg">
            <div
              className="congestion-bar-fill"
              style={{ width: `${congestionPct}%`, background: congestionColor, transition: 'width 0.4s, background 0.4s' }}
            />
          </div>
        </div>

        {/* Run button */}
        <button
          className={`sim-run-btn ${runLoading ? 'loading' : ''}`}
          onClick={runSimulation}
          disabled={runLoading}
        >
          {runLoading ? (
            <><span className="spin">⟳</span> Simulating...</>
          ) : (
            <><span>⚡</span> Run Simulation</>
          )}
        </button>
      </div>

      {/* Simulation result */}
      {(simResult || simError || runLoading) && (
        <div className="sim-result">
          <div className="sim-result-label">📊 Simulation Report</div>
          {simError && <div className="sim-error">{simError}</div>}
          {runLoading && !simResult && (
            <div className="sim-typing">
              <span className="dot" /><span className="dot" /><span className="dot" />
              <span>Running simulation...</span>
            </div>
          )}
          {simResult && (
            <div className="sim-text">
              {simResult}
              {runLoading && <span className="cursor">▋</span>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SimulationPanel;
