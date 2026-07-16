import React from 'react';

function formatTimestamp(ts) {
  if (!ts) return '--';
  return ts.replace('T', ' ').slice(0, 16);
}

function WeatherBar({ timestamp, genNow, genNext, timestamps, selectedIndex, onSelectIndex }) {
  const rising = genNext > genNow;

  return (
    <div className="weather-bar">
      <div className="weather-item">
        <div className="weather-label">Simulated Time</div>
        <div className="weather-value">{formatTimestamp(timestamp)}</div>
      </div>
      <div className="divider" />
      <div className="weather-item">
        <div className="weather-label">Fleet Solar Output (Now)</div>
        <div className="weather-value">{genNow.toFixed(1)} kWh</div>
      </div>
      <div className="divider" />
      <div className="weather-item">
        <div className="weather-label">Fleet Solar Output (Next Hour)</div>
        <div className="weather-value" style={{ color: rising ? '#10b981' : '#ef4444' }}>
          {genNext.toFixed(1)} kWh
        </div>
      </div>
      <div className="time-slider">
        <input
          type="range"
          min={0}
          max={Math.max(0, timestamps.length - 1)}
          value={selectedIndex}
          onChange={e => onSelectIndex(Number(e.target.value))}
        />
      </div>
      <div className="forecast-badge">
        {rising ? '☀️ Output rising next hour → price may fall' : '⚠️ Output dropping next hour → price rising'}
      </div>
    </div>
  );
}

export default WeatherBar;
