import { useState, useEffect, useRef } from 'react';
import '../styles/AIInsightsPanel.css';

// Zone-specific prompt builder
function buildPrompt(zone) {
  const statsText = Object.entries(zone.stats)
    .map(([k, v]) => `• ${k.replace(/([A-Z])/g, ' $1')}: ${v}`)
    .join('\n');

  return `You are an expert AI urban planner and city co-pilot. A city operator just clicked on the "${zone.label}" hex zone in their smart city dashboard.

Zone details:
${statsText}

Zone description: ${zone.description}
Planning focus: ${zone.aiHint}

Provide a structured urban intelligence report with exactly these sections:

**📊 Current Situation**
2-3 sentences describing the zone's current state based on the data.

**🚦 Key Issues**
3 bullet points with the most critical issues, each starting with an emoji.

**💡 AI Recommendations**
3 actionable recommendations ranked by impact, each with a short rationale.

**🔮 5-Year Forecast**
2 sentences on expected trajectory if current trends continue.

Be specific, data-driven, and concise. Use the actual numbers from the zone data.`;
}

const ZONE_ICONS = {
  residential: '🏘️',
  commercial: '🏬',
  industrial: '🏭',
  parks: '🌳',
  transport: '🚉',
};

const AIInsightsPanel = ({ selectedZone, apiKey }) => {
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastZoneId, setLastZoneId] = useState(null);
  const abortRef = useRef(null);
  const responseRef = useRef(null);

  useEffect(() => {
    if (!selectedZone) return;
    if (selectedZone.id === lastZoneId) return; // don't re-fetch if same zone

    if (!apiKey || apiKey.trim().length < 20) {
      setError('Please enter your Google Cloud API key using the 🔑 button in the header to get real AI analysis.');
      setResponse('');
      return;
    }

    // Abort any running request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const run = async () => {
      setLoading(true);
      setResponse('');
      setError('');
      setLastZoneId(selectedZone.id);

      try {
        const GEMINI_MODEL = 'gemini-2.5-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse&key=${apiKey.trim()}`;

        const systemInstruction = 'You are an expert AI urban planning co-pilot. Provide concise, data-driven, actionable urban intelligence. Always use emojis for visual clarity. Format in markdown.';

        const res = await fetch(url, {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: 'user', parts: [{ text: buildPrompt(selectedZone) }] }],
            generationConfig: {
              temperature: 0.65,
              maxOutputTokens: 700,
            },
          }),
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson.error?.message || `Google Cloud API Error ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (!data) continue;
            try {
              const parsed = JSON.parse(data);
              const token = parsed.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
              if (token) {
                setResponse(prev => prev + token);
                if (responseRef.current) {
                  responseRef.current.scrollTop = responseRef.current.scrollHeight;
                }
              }
            } catch { /* skip malformed chunks */ }
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(`Failed: ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    };

    run();
    return () => controller.abort();
  }, [selectedZone, apiKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Empty state
  if (!selectedZone) {
    return (
      <div className="ai-panel empty">
        <div className="ai-empty-icon">🗺️</div>
        <div className="ai-empty-title">Click a hex zone on the map</div>
        <div className="ai-empty-sub">The AI will analyse that zone using real-time urban data and generate planning insights</div>
        <div className="ai-empty-zones">
          <div className="ai-zone-chip" style={{ borderColor: '#3b82f655', color: '#3b82f6' }}>🏘️ Residential</div>
          <div className="ai-zone-chip" style={{ borderColor: '#f59e0b55', color: '#f59e0b' }}>🏬 Commercial</div>
          <div className="ai-zone-chip" style={{ borderColor: '#ef444455', color: '#ef4444' }}>🏭 Industrial</div>
          <div className="ai-zone-chip" style={{ borderColor: '#22c55e55', color: '#22c55e' }}>🌳 Green Zone</div>
          <div className="ai-zone-chip" style={{ borderColor: '#a855f755', color: '#a855f7' }}>🚉 Transport</div>
        </div>
        {!apiKey && (
          <div className="ai-api-notice">
            🔑 Add your Google Cloud API key in the header to enable AI analysis
          </div>
        )}
      </div>
    );
  }

  const zoneColor = selectedZone.color;

  return (
    <div className="ai-panel filled" style={{ '--zc': zoneColor }}>
      {/* Zone header */}
      <div className="ai-zone-header" style={{ borderColor: zoneColor + '33' }}>
        <span className="ai-zone-emoji">{ZONE_ICONS[selectedZone.id] || selectedZone.emoji}</span>
        <div className="ai-zone-meta">
          <div className="ai-zone-name" style={{ color: zoneColor }}>
            {selectedZone.label}
          </div>
          <div className="ai-zone-desc">{selectedZone.description}</div>
        </div>
        <div className={`ai-status-badge ${loading ? 'analyzing' : response ? 'done' : 'idle'}`}>
          {loading ? '⟳ Analysing...' : response ? '✓ Analysis Ready' : '—'}
        </div>
      </div>

      {/* Zone quick stats */}
      <div className="ai-stats-row">
        {Object.entries(selectedZone.stats).slice(0, 4).map(([k, v]) => (
          <div key={k} className="ai-stat-chip">
            <div className="ai-stat-k">{k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</div>
            <div className="ai-stat-v" style={{ color: zoneColor }}>{v}</div>
          </div>
        ))}
      </div>

      {/* Response area */}
      <div className="ai-response-area" ref={responseRef}>
        {!apiKey && (
          <div className="ai-no-key">
            <div className="ai-no-key-icon">🔑</div>
            <div>Add your Google Cloud API key in the header to get real AI urban planning insights for this zone.</div>
          </div>
        )}
        {error && <div className="ai-error">{error}</div>}
        {loading && !response && (
          <div className="ai-thinking">
            <span className="dot" /><span className="dot" /><span className="dot" />
            <span>Analysing {selectedZone.label}...</span>
          </div>
        )}
        {response && (
          <div className="ai-md-response">
            {/* Render markdown-ish text by converting ** headers and bullet points */}
            {response.split('\n').map((line, i) => {
              if (line.startsWith('**') && line.endsWith('**')) {
                return <div key={i} className="ai-section-header">{line.replace(/\*\*/g, '')}</div>;
              }
              if (line.startsWith('• ') || line.startsWith('- ')) {
                return <div key={i} className="ai-bullet">{line.slice(2)}</div>;
              }
              if (line.trim() === '') return <div key={i} className="ai-spacer" />;
              return <div key={i} className="ai-line">{line.replace(/\*\*/g, '')}</div>;
            })}
            {loading && <span className="ai-cursor">▋</span>}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInsightsPanel;
