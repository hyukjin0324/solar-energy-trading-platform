import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import WeatherBar from './components/WeatherBar';
import PriceCards from './components/PriceCards';
import HouseholdGrid from './components/HouseholdGrid';
import TradingEngine from './components/TradingEngine';
import TradeLog from './components/TradeLog';
import { runTradingEngine } from './utils/tradingEngine';
import {
  loadEnergyData,
  getAvailableTimestamps,
  getHouseholdsAtTimestamp,
  getFleetGenerationAt,
} from './utils/energyDataLoader';
import './App.css';

function App() {
  const [records, setRecords] = useState(null);
  const [timestamps, setTimestamps] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    loadEnergyData().then(data => {
      const ts = getAvailableTimestamps(data);
      setRecords(data);
      setTimestamps(ts);
      setSelectedIndex(Math.min(7, ts.length - 1)); // default to 07:00 on day 1 — a mixed-hour where trades actually occur
    });
  }, []);

  const currentTimestamp = timestamps[selectedIndex];
  const nextTimestamp = timestamps[selectedIndex + 1] ?? currentTimestamp;

  const households = useMemo(() => {
    if (!records || !currentTimestamp) return [];
    return getHouseholdsAtTimestamp(records, currentTimestamp);
  }, [records, currentTimestamp]);

  const genNow = useMemo(() => (
    records && currentTimestamp ? getFleetGenerationAt(records, currentTimestamp) : 0
  ), [records, currentTimestamp]);

  const genNext = useMemo(() => (
    records && nextTimestamp ? getFleetGenerationAt(records, nextTimestamp) : 0
  ), [records, nextTimestamp]);

  useEffect(() => {
    setResult(null);
  }, [selectedIndex]);

  async function handleRun() {
    setRunning(true);
    setResult(null);
    setStep(0);
    for (let i = 1; i <= 5; i++) {
      await new Promise(r => setTimeout(r, 400));
      setStep(i);
    }
    const res = runTradingEngine(households, genNow, genNext);
    setResult(res);
    setRunning(false);
  }

  const matchedIds = result
    ? result.trades.flatMap(t => [t.seller, t.buyer])
    : [];

  if (!records) {
    return (
      <div className="app">
        <Header />
        <div className="main">
          <div className="section-title">Loading simulation data…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Header />
      <div className="main">
        <WeatherBar
          timestamp={currentTimestamp}
          genNow={genNow}
          genNext={genNext}
          timestamps={timestamps}
          selectedIndex={selectedIndex}
          onSelectIndex={setSelectedIndex}
        />
        <PriceCards result={result} />
        <HouseholdGrid households={households} matchedIds={matchedIds} />
        <div className="bottom-grid">
          <TradingEngine result={result} running={running} step={step} onRun={handleRun} />
          <TradeLog result={result} />
        </div>
      </div>
    </div>
  );
}

export default App;
