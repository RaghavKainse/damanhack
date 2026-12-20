import { useState } from 'react';
import { screenHistoricalRows } from '../utils/shadowHistorical.js';

export default function ShadowHistorical() {
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState('');
  async function load(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setResult(null);
    setNotice('Reading local file…');
    try {
      if (file.size > 1024 * 1024) throw Error('Choose a JSON file under 1 MB.');
      setResult(screenHistoricalRows(JSON.parse(await file.text())));
      setNotice('');
    } catch (error) {
      setNotice(error.message);
    }
  }
  const count = (key, target) => result.filter(r => target === 'side' ? r[key][0] === (r.actual >= 5) : r[key][1] === r.actual).length;
  return <section className="glass-panel backtest-panel" aria-labelledby="shadow-historical">
    <p className="backtest-kicker">EXPERIMENTAL · HISTORICAL SIMULATION ONLY</p>
    <h2 id="shadow-historical" className="font-heading">Test adaptive learning with a local history file</h2>
    <p>Choose a chronological JSON array of [issue ID string, digit number] pairs: 2,326 settled warm-up draws ending at issue 20261209100050401, followed by exactly 20 later settled draws. The candidate scores each replay pick before learning from that result.</p>
    <p>Your file is read only in this browser. The website does not verify its source or whether the draws were genuinely unseen. This is not a live prediction or a promotion test.</p>
    <label>Local history JSON <input type="file" accept=".json,application/json" onChange={load} /></label>
    {notice && <p role="status">{notice}</p>}
    {result && <div role="status">
      <p>Adaptive candidate: {count('candidate','side')}/20 Big–Small; {count('candidate','exact')}/20 exact digit.</p>
      <p>Expanding-frequency baseline: {count('frequency','side')}/20 Big–Small; {count('frequency','exact')}/20 exact digit.</p>
      <p>Uniform chance expectation: 10/20 Big–Small; 2/20 exact digit.</p>
    </div>}
  </section>;
}
