/*
 * Draws a sample paper from data/docSamples.js, with its numbered marks, under a SAMPLE watermark.
 * The drawings (survey sketch, layout, building plan, family tree) are made-up and simplified.
 */

/** A numbered mark; the sample's marks list explains it */
export const Mark = ({ n }) => <span className="doc-mark" aria-label={`Point ${n}`}>{n}</span>;

const SvgMark = ({ n, x, y }) => (
  <g className="doc-mark-svg" aria-label={`Point ${n}`}>
    <circle cx={x} cy={y} r="9" />
    <text x={x} y={y + 3.6} textAnchor="middle">{n}</text>
  </g>
);

const Cell = ({ c }) => (typeof c === 'object' && c ? <>{c.m && <Mark n={c.m} />}{c.v}</> : c);

function SurveyArt() {
  return (
    <svg viewBox="0 0 380 250" className="doc-art" role="img" aria-label="Sketch of survey number 45/2 split into two parts">
      <text x="190" y="14" textAnchor="middle" className="t-mute">Sy. No. 44</text>
      <text x="12" y="125" className="t-mute" transform="rotate(-90 12 125)" textAnchor="middle">Sy. No. 51</text>
      <text x="370" y="120" className="t-mute" transform="rotate(90 370 120)" textAnchor="middle">Sy. No. 46</text>
      <polygon points="40,28 175,22 180,204 32,212" className="a-buy" />
      <polygon points="175,22 312,18 336,198 180,204" className="a-land" />
      <line x1="175" y1="22" x2="180" y2="204" className="a-cut" />
      <text x="106" y="112" textAnchor="middle" className="t-strong">45/2A</text>
      <text x="106" y="130" textAnchor="middle">1-00 (for sale)</text>
      <text x="256" y="112" textAnchor="middle" className="t-strong">45/2B</text>
      <text x="256" y="130" textAnchor="middle">2-20</text>
      <text x="105" y="40" textAnchor="middle" className="t-small">138 m</text>
      <text x="44" y="120" className="t-small" transform="rotate(-88 44 120)" textAnchor="middle">184 m</text>
      <rect x="20" y="214" width="340" height="18" className="a-road" />
      <text x="190" y="227" textAnchor="middle" className="t-small">Cart track · ಬಂಡಿ ದಾರಿ</text>
      <g className="a-north"><line x1="350" y1="56" x2="350" y2="30" /><polygon points="344,36 350,24 356,36" /><text x="350" y="70" textAnchor="middle">N</text></g>
      <SvgMark n={3} x={136} y={10} />
      <SvgMark n={4} x={60} y={223} />
    </svg>
  );
}

function LayoutArt() {
  const site = (n, x, y, hi) => (
    <g key={n}>
      <rect x={x} y={y} width="46" height="62" className={hi ? 'a-buy' : 'a-site'} />
      <text x={x + 23} y={y + 30} textAnchor="middle" className={hi ? 't-strong' : ''}>{n}</text>
      {hi && <text x={x + 23} y={y + 46} textAnchor="middle" className="t-small">30×40</text>}
    </g>
  );
  return (
    <svg viewBox="0 0 380 230" className="doc-art" role="img" aria-label="Layout plan with sites, roads, a park and a civic amenity site">
      <rect x="0" y="0" width="22" height="230" className="a-road" />
      <text x="11" y="115" textAnchor="middle" className="t-small" transform="rotate(-90 11 115)">9 m road</text>
      {[17, 16, 15, 14, 13].map((n, i) => site(n, 30 + i * 50, 22))}
      <rect x="280" y="22" width="92" height="62" className="a-ca" />
      <text x="326" y="50" textAnchor="middle" className="t-strong">CA site</text>
      <text x="326" y="66" textAnchor="middle" className="t-small">ಸೌಲಭ್ಯ ನಿವೇಶನ</text>
      <rect x="22" y="92" width="358" height="36" className="a-road" />
      <text x="200" y="115" textAnchor="middle" className="t-small">12 m road · ೧೨ ಮೀ. ರಸ್ತೆ</text>
      {[8, 9, 10, 11].map((n, i) => site(n, 30 + i * 50, 136))}
      {site(12, 230, 136, true)}
      <rect x="280" y="136" width="92" height="62" className="a-park" />
      <text x="326" y="164" textAnchor="middle" className="t-strong">Park</text>
      <text x="326" y="180" textAnchor="middle" className="t-small">ಉದ್ಯಾನ</text>
      <SvgMark n={2} x={253} y={214} />
      <SvgMark n={3} x={366} y={146} />
      <SvgMark n={4} x={60} y={110} />
    </svg>
  );
}

function PlanArt() {
  return (
    <svg viewBox="0 0 380 240" className="doc-art" role="img" aria-label="Building plan inside the site, with open space on all sides">
      <rect x="70" y="14" width="240" height="190" className="a-site" />
      <text x="78" y="28" className="t-small">Site 30 × 40 ft</text>
      <rect x="94" y="46" width="192" height="126" className="a-building" />
      <text x="190" y="104" textAnchor="middle" className="t-strong">Ground + 1 floor</text>
      <text x="190" y="121" textAnchor="middle" className="t-small">ನೆಲ + 1 ಮಹಡಿ</text>
      <line x1="190" y1="172" x2="190" y2="204" className="a-dim" />
      <text x="196" y="193" className="t-small">front 5 ft</text>
      <line x1="70" y1="110" x2="94" y2="110" className="a-dim" />
      <text x="40" y="104" className="t-small">side</text>
      <text x="40" y="118" className="t-small">3 ft</text>
      <line x1="250" y1="14" x2="250" y2="46" className="a-dim" />
      <text x="256" y="34" className="t-small">rear 4 ft</text>
      <rect x="40" y="208" width="300" height="20" className="a-road" />
      <text x="190" y="222" textAnchor="middle" className="t-small">30 ft road</text>
      <SvgMark n={3} x={82} y={188} />
    </svg>
  );
}

function TreeArt() {
  const node = (x, y, name, rel, cls = '') => (
    <g className={`a-node ${cls}`}>
      <rect x={x - 62} y={y - 20} width="124" height="40" rx="8" />
      <text x={x} y={y - 3} textAnchor="middle" className="t-strong">{name}</text>
      <text x={x} y={y + 12} textAnchor="middle" className="t-small">{rel}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 400 250" className="doc-art" role="img" aria-label="Family tree with a son, a late son with two children, and a daughter">
      <path d="M200 50 V72 M70 72 H330 M70 72 V96 M200 72 V96 M330 72 V96 M200 136 V160 M130 160 H270 M130 160 V184 M270 160 V184" className="a-line" />
      {node(200, 30, 'Kempanna', 'late, d. 2009 · ಮೃತ', 'is-late')}
      {node(70, 116, 'K. Ramappa', 'son · ಮಗ')}
      {node(200, 116, 'Krishnappa', 'son, late d. 2018 · ಮೃತ', 'is-late')}
      {node(330, 116, 'Gowramma', 'daughter, married · ಮಗಳು')}
      {node(130, 204, 'Ravi', 'grandson · ಮೊಮ್ಮಗ')}
      {node(270, 204, 'Kavya', 'granddaughter · ಮೊಮ್ಮಗಳು')}
      <SvgMark n={1} x={386} y={98} />
      <SvgMark n={2} x={256} y={98} />
    </svg>
  );
}

const ART = { survey: SurveyArt, layout: LayoutArt, plan: PlanArt, tree: TreeArt };

function Block({ b }) {
  const mark = b.m ? <Mark n={b.m} /> : null;
  switch (b.t) {
    case 'top':
      return <div className="doc-top">{mark}<span>{b.left}</span><span>{b.right}</span></div>;
    case 'head':
      return <div className="doc-head">{b.lines.map((l, i) => <div key={i}>{i === 0 && mark}{l}</div>)}</div>;
    case 'title':
      return <div className="doc-title">{mark}{b.text}</div>;
    case 'sub':
      return <div className="doc-sub">{b.text}</div>;
    case 'para':
      return <p className="doc-para">{mark}{b.text}</p>;
    case 'fields':
      return (
        <dl className="doc-fields">
          {mark && <div className="doc-fields-mark">{mark}</div>}
          {b.rows.map((r) => (
            <div key={r.l}>
              <dt>{r.m && <Mark n={r.m} />}{r.l}</dt>
              <dd>{r.v}</dd>
            </div>
          ))}
        </dl>
      );
    case 'list':
      return <ol className="doc-list">{b.items.map((it, i) => <li key={i}>{it.m && <Mark n={it.m} />}{it.text}</li>)}</ol>;
    case 'table':
      return (
        <div className="doc-table-wrap">
          <table className="doc-table">
            <thead><tr>{b.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{b.rows.map((row, i) => <tr key={i}>{row.map((c, j) => <td key={j}><Cell c={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    case 'art': {
      const Art = ART[b.kind];
      return <div className="doc-art-wrap">{mark}<Art /></div>;
    }
    case 'sign':
      return <div className="doc-sign">{mark}{b.items.map((s) => <span key={s}><i aria-hidden="true">~~~~~~</i>{s}</span>)}</div>;
    case 'seal':
      return <div className="doc-seal">{mark}{b.text}</div>;
    case 'fine':
      return <p className="doc-fine">{mark}{b.text}</p>;
    default:
      return null;
  }
}

/** The paper itself. `mini` = a small preview without marks' labels, for the gallery. */
export default function DocPaper({ sample, mini = false }) {
  return (
    <div className={`doc-paper ${mini ? 'doc-paper--mini' : ''}`} aria-hidden={mini || undefined}>
      <div className="doc-watermark" aria-hidden="true">
        <span>ಮಾದರಿ · SAMPLE</span>
        <span>NOT A REAL DOCUMENT</span>
        <span>ಮಾದರಿ · SAMPLE</span>
      </div>
      {sample.blocks.map((b, i) => <Block key={i} b={b} />)}
    </div>
  );
}
