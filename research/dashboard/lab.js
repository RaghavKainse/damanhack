'use strict';

const get = (id) => document.getElementById(id);
const num = new Intl.NumberFormat('en-IN');
const pct = (value) => Number.isFinite(value) ? `${(100 * value).toFixed(1)}%` : '—';
const count = (value) => value != null ? num.format(value) : '—';
const text = (id, value) => { get(id).textContent = value; };
const intervals = (m) => Array.isArray(m?.ci95) ? `${pct(m.ci95[0])}–${pct(m.ci95[1])} 95% CI` : '';
const displayName = (value) => String(value ?? 'Unspecified').replaceAll('_', ' ');
const metricLine = (m) => m?.n ? `${count(m.correct)} / ${count(m.n)} correct · ${intervals(m)}` : '';
const experimentKey = (e) => e?.name ?? e?.id;
const pick = (xs, key) => {
  const k = typeof key === 'object' && key !== null ? key.name ?? key.id ?? key.model : key;
  return xs.find(e => experimentKey(e) === k || e.id === k);
};
function trackCell(cell, m) {
  cell.append(document.createTextNode(pct(m?.accuracy)));
  if (m?.n) {
    const detail = document.createElement('small');
    detail.textContent = metricLine(m);
    if (Number.isFinite(m.log_loss)) {
      const loss = document.createElement('small');
      loss.textContent = `Log loss ${m.log_loss.toFixed(3)} · Brier ${m.brier.toFixed(3)}`;
      cell.append(detail, loss);
      return;
    }
    cell.append(detail);
  }
}
function modelRows(experiments, split, selected) {
  const rows = get('rows');
  rows.replaceChildren();
  for (const model of experiments) {
    const row = document.createElement('tr');
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = displayName(experimentKey(model));
    if (selected.includes(model)) row.classList.add('selected');
    const binary = document.createElement('td');
    const exact = document.createElement('td');
    trackCell(binary, model[split]?.big_small);
    trackCell(exact, model[split]?.exact_number);
    const state = document.createElement('td');
    state.textContent = displayName(model.status ?? 'evaluated');
    if (model.error || model.reason || model.failure?.error) {
      const reason = document.createElement('small');
      reason.textContent = model.error ?? model.reason ?? model.failure.error;
      state.append(reason);
    }
    row.append(name, binary, exact, state);
    rows.append(row);
  }
}
function addData(label, value) {
  const part = document.createElement('div');
  const title = document.createElement('dt');
  const content = document.createElement('dd');
  title.textContent = label;
  content.textContent = value;
  part.append(title, content);
  get('data-list').append(part);
}
function render(report) {
  const experiments = report.experiments;
  if (!Array.isArray(experiments) || !experiments.length) throw new Error('Missing experiments');
  const data = report.data;
  const selection = report.selection;
  const a = pick(experiments, selection.big_small);
  const b = pick(experiments, report.selection_excluding_baselines?.exact_number ?? selection.exact_number);
  const exactBaseline = pick(experiments, selection.exact_number)?.holdout?.exact_number;
  const binary = a?.holdout?.big_small;
  const exact = b?.holdout?.exact_number;
  const n = report.split.holdout_rows ?? data.holdout_rows;
  const supported = report.interpretation?.target_supported === true;
  text('decision-title', supported ? 'The holdout supports the target here' : '70% accuracy was not supported');
  text('decision-detail', binary ? `The validation-selected Big–Small model scored ${pct(binary?.accuracy)} on ${count(n)} final holdout rounds. Check the baselines and uncertainty below before interpreting the result.` : 'The validation-selected model had no valid final holdout score. No replacement was selected after looking at the holdout.');
  text('binary', pct(binary?.accuracy));
  text('binary-detail', a ? `${displayName(experimentKey(a))} · ${metricLine(binary)}` : 'No model met validation requirements');
  text('exact', pct(exact?.accuracy));
  text('exact-detail', b ? `${displayName(experimentKey(b))} · ${metricLine(exact)} · Selected baseline: ${pct(exactBaseline?.accuracy)}` : 'No non-baseline model met validation requirements');
  text('holdout', count(n));
  text('holdout-detail', 'Later rounds held back from model selection');
  addData('Unique completed rounds', count(data.draws));
  addData('History range (round IDs)', `${data.first_issue} to ${data.last_issue}`);
  addData('Duplicate entries removed', count(data.duplicate_rows));
  addData('Warm-up / validation / holdout', [report.split.warmup_rows, report.split.validation_rows, n].map(count).join(' / '));
  addData('Holdout begins at round', String(data.holdout_first_issue ?? report.split.holdout_first_issue ?? '—'));
  if (Number.isFinite(data.gaps)) addData('Gaps between observed rounds', count(data.gaps));
  addData('Other game rounds excluded', count(data.other_game_rows));
  if (Number.isFinite(report.diagnostics?.observed_big_rate)) {
    addData('Observed Big share', pct(report.diagnostics.observed_big_rate));
    addData('Digit uniformity test (exploratory p)', report.diagnostics.digit_uniformity_p.toFixed(3));
    addData('Adjacent side test (exploratory p)', report.diagnostics.adjacent_side_dependence_p.toFixed(3));
  }
  const refresh = () => modelRows(experiments, get('split').value, [a, b]);
  get('split').addEventListener('change', refresh);
  refresh();
  get('load-status').hidden = true;
  get('content').hidden = false;
}
fetch('./report.json', { cache: 'no-cache' })
  .then(response => {
    if (!response.ok) throw new Error(`Report status ${response.status}`);
    return response.json();
  })
  .then(render)
  .catch(() => text('load-status', 'The verified backtest report couldn’t be loaded. No result is being displayed.'));
