import ShadowHistorical from './ShadowHistorical.jsx';
import { useEffect, useState } from 'react';
import { Activity, ArrowLeft, Download, FlaskConical } from 'lucide-react';
import report from '../../research/dashboard/report.json';
import reportUrl from '../../research/dashboard/report.json?url';
import HistoricalReplay from './HistoricalReplay.jsx';
import './BacktestReport.css';

const fmt = new Intl.NumberFormat('en-IN');
const pct = value => Number.isFinite(value) ? `${(value * 100).toFixed(2)}%` : '—';
const byName = key => report.experiments.find(model => model.name === key);
const binary = byName(report.selection.big_small)?.holdout?.big_small;
const exact = byName(report.selection_excluding_baselines.exact_number)?.holdout?.exact_number;
const random = byName('uniform_random')?.holdout;
const names = {
  uniform_random: 'Uniform random (seeded)',
  expanding_frequency: 'Expanding frequency',
  rolling_96: 'Rolling frequency (96)',
  markov_1: 'Markov-1',
  markov_2: 'Markov-2',
  online_softmax: 'Online softmax',
};
const metricDetail = value => value ? `${value.correct}/${value.n} correct` : 'No valid result';
const interval = value => value ? `${pct(value.ci95[0])}–${pct(value.ci95[1])} nominal 95% interval` : '';

export function BacktestBanner() {
  return (
    <aside className="glass-panel backtest-banner" aria-label="Independent historical backtest">
      <div>
        <strong>30-second historical backtest</strong>
        <p>Big–Small: {pct(binary?.accuracy)} on {report.split.holdout_rows} held-back rounds. No verified predictive edge.</p>
      </div>
      <a className="backtest-link" href="/backtest"><FlaskConical size={17} aria-hidden="true" /> View backtest</a>
    </aside>
  );
}

export default function BacktestReport() {
  const [split, setSplit] = useState('holdout');
  useEffect(() => {
    document.title = 'WinGo Historical Backtest | Daman WinGo AI';
    try {
      const theme = localStorage.getItem('wingo_ui_theme_v1') === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', theme);
    } catch {
      // Storage access is optional.
    }
  }, []);
  return (
    <main className="backtest-page">
      <header className="glass-panel backtest-banner backtest-mast">
        <strong>DAMAN <span>WinGo</span> AI</strong>
        <a className="backtest-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Main dashboard</a>
      </header>
      <section className="glass-panel backtest-panel" aria-labelledby="backtest-title">
        <p className="backtest-kicker"><FlaskConical size={17} aria-hidden="true" /> SIMULATION ONLY · WINGO 30S</p>
        <h1 id="backtest-title" className="font-heading">Historical prediction backtest</h1>
        <p>On the locked holdout, the selected Big–Small model matched sampled random accuracy. The results do not support a 70% target or prove future accuracy.</p>
        <div className="backtest-metrics">
          <article><h2>Big–Small</h2><b>{pct(binary?.accuracy)}</b><p>{metricDetail(binary)} · {interval(binary)}</p></article>
          <article><h2>Exact digit · predictive model</h2><b>{pct(exact?.accuracy)}</b><p>{metricDetail(exact)} · uniform expectation: 10%</p></article>
          <article><h2>Final holdout</h2><b>{fmt.format(report.split.holdout_rows)}</b><p>Later rounds excluded from model selection</p></article>
        </div>
      </section>
      <HistoricalReplay />
      <ShadowHistorical />
      <section className="glass-panel backtest-panel" aria-labelledby="backtest-models">
        <div className="backtest-toolbar">
          <h2 id="backtest-models" className="font-heading"><Activity size={20} aria-hidden="true" /> Model comparison</h2>
          <label>Data split <select value={split} onChange={event => setSplit(event.target.value)}>
            <option value="holdout">Final holdout</option><option value="validation">Validation</option>
          </select></label>
        </div>
        <p>Uniform expectations: 50% Big–Small and 10% exact digit. On this holdout the seeded random run scored {pct(random?.big_small?.accuracy)} and {pct(random?.exact_number?.accuracy)} respectively.</p>
        <div tabIndex={0} className="backtest-table-wrap" aria-label="Scrollable model comparison">
          <table>
            <thead><tr><th scope="col">Model</th><th scope="col">Big–Small</th><th scope="col">Exact digit</th><th scope="col">Status</th></tr></thead>
            <tbody>{report.experiments.map(model => {
              const scores = model[split];
              return <tr key={model.name}>
                <th scope="row">{names[model.name] || model.name}<small>{model.family.replaceAll('_', ' ')}</small></th>
                {['big_small', 'exact_number'].map(target => <td key={target}>{pct(scores?.[target]?.accuracy)}<small>{metricDetail(scores?.[target])}</small></td>)}
                <td>{model.status}{model.failure?.error && <small>{model.failure.error}</small>}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </section>
      <section className="glass-panel backtest-panel" aria-labelledby="backtest-data">
        <h2 id="backtest-data" className="font-heading">Data and limitations</h2>
        <p>{fmt.format(report.data.draws)} unique settled rounds (5–24 November 2026). 0–4 = Small; 5–9 = Big. The historical holdout was unseen by this evaluation, not collected prospectively. No live feeds or betting actions run on this page.</p>
        <a className="backtest-link" href={reportUrl} download="wingo-backtest.json"><Download size={17} aria-hidden="true" /> Download experiment results</a>
      </section>
    </main>
  );
}
