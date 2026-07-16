const DATA_URL = '/data/p2p_energy_data_output.json';

const HOUSE_ICONS = ['🏠', '🏡', '🏘️'];

let cache = null;

export async function loadEnergyData() {
  if (cache) return cache;
  const res = await fetch(DATA_URL);
  if (!res.ok) {
    throw new Error(`Failed to load energy data: ${res.status} ${res.statusText}`);
  }
  cache = await res.json();
  return cache;
}

function iconForPeer(peerId) {
  let hash = 0;
  for (let i = 0; i < peerId.length; i++) {
    hash = (hash * 31 + peerId.charCodeAt(i)) >>> 0;
  }
  return HOUSE_ICONS[hash % HOUSE_ICONS.length];
}

export function getAvailableTimestamps(records) {
  return [...new Set(records.map(r => r.timestamp))].sort();
}

export function getHouseholdsAtTimestamp(records, timestamp) {
  return records
    .filter(r => r.timestamp === timestamp)
    .map(r => ({
      id: r.peer_id,
      icon: iconForPeer(r.peer_id),
      gen: r.forecasted_generation_kwh,
      demand: r.forecasted_demand_kwh,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function getFleetGenerationAt(records, timestamp) {
  return records
    .filter(r => r.timestamp === timestamp)
    .reduce((sum, r) => sum + r.forecasted_generation_kwh, 0);
}
