import { useMemo, useState } from 'react';
import { FaCalculator } from 'react-icons/fa';
import { bi, useLang } from '../context/LangContext.jsx';
import { formatPrice } from '../utils/format.js';
import { emiOf, loanTerms, LOAN_STEP, MIN_LOAN, RATE_MAX, RATE_MIN, yearlyPlan } from '../utils/emi.js';

const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const LIMIT_TEXT = {
  home: (max) => `RBI rules let banks lend up to ${max} here.`,
  plot: (max) => `Banks usually lend up to ${max} here.`,
  farm: () => 'Your bank decides how much it will lend.',
};
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** A number box with a slider under it. Typing updates the result live; out-of-range values snap back on blur. */
function Control({ id, label, kn, prefix, suffix, value, shown, min, max, step, whole, onChange, children }) {
  const [draft, setDraft] = useState(null);
  const read = (text) => {
    const n = parseFloat(text.replace(/[^\d.]/g, ''));
    return whole ? Math.round(n) : Math.round(n * 100) / 100;
  };
  const type = (text) => {
    setDraft(text);
    const n = read(text);
    if (n >= min && n <= max) onChange(n);
  };
  const finish = () => {
    if (draft == null) return;
    const n = read(draft);
    if (!Number.isNaN(n)) onChange(clamp(n, min, max));
    setDraft(null);
  };
  return (
    <div className="emi-control">
      <div className="emi-control-top">
        <label className="field-label" htmlFor={id}>{label} <small className="kn">{kn}</small></label>
        <span className="emi-box">
          {prefix && <span aria-hidden="true">{prefix}</span>}
          <input
            id={id} type="text" inputMode={whole ? 'numeric' : 'decimal'} autoComplete="off"
            value={draft ?? shown ?? value}
            onChange={(e) => type(e.target.value)} onBlur={finish}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {suffix && <span>{suffix}</span>}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value} aria-label={label}
        onChange={(e) => { setDraft(null); onChange(Number(e.target.value)); }}
      />
      {children && <p className="help">{children}</p>}
    </div>
  );
}

/** "EMI from ₹x/month" under the price; jumps to the calculator. */
export function EmiHint({ property }) {
  useLang();
  const t = loanTerms(property);
  if (!t) return null;
  return (
    <button
      type="button" className="emi-hint"
      onClick={() => document.getElementById('emi')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
    >
      <FaCalculator aria-hidden="true" /> <span>EMI about <b>{rupees(emiOf(t.loan, t.rate, t.years))}</b>/month</span> <u>{bi('Calculate', 'ಲೆಕ್ಕ ಹಾಕಿ')}</u>
    </button>
  );
}

/** Loan calculator for sale ads. Give it key={property._id} so it starts fresh on each ad. */
export default function EmiCalculator({ property }) {
  useLang();
  const t = loanTerms(property);
  const [loan, setLoan] = useState(t?.loan);
  const [rate, setRate] = useState(t?.rate);
  const [years, setYears] = useState(t?.years);
  const [open, setOpen] = useState(false);
  const plan = useMemo(() => (open ? yearlyPlan(loan, rate, years) : []), [open, loan, rate, years]);
  if (!t) return null;

  const price = property.price;
  const emi = emiOf(loan, rate, years);
  const total = emi * years * 12;
  const interest = total - loan;
  const interestPct = Math.round((interest / total) * 100);
  const parts = [
    { key: 'principal', pct: 100 - interestPct, name: 'Loan amount', amount: loan },
    { key: 'interest', pct: interestPct, name: 'Interest', amount: interest },
  ];

  return (
    <section className="card emi" id="emi" aria-labelledby="emi-title">
      <h2 className="card-title" id="emi-title">EMI calculator <small className="kn">ಇಎಂಐ ಲೆಕ್ಕಾಚಾರ</small></h2>
      {t.kind === 'farm' && (
        <p className="emi-note">Banks don’t give home loans for farm land. A farm land loan is mostly for farmers and is usually for about 10 years, so ask your bank first.</p>
      )}
      <div className="emi-grid">
        <div>
          <Control
            id="emi-loan" label="Loan amount" kn="ಸಾಲದ ಮೊತ್ತ" prefix="₹" whole
            value={loan} shown={loan.toLocaleString('en-IN')} min={MIN_LOAN} max={t.max} step={LOAN_STEP} onChange={setLoan}
          >
            You pay <b>{formatPrice(price - loan)}</b> yourself ({Math.round(((price - loan) / price) * 100)}% of {formatPrice(price)}).
            {' '}{LIMIT_TEXT[t.kind](formatPrice(t.max))}
          </Control>
          <Control
            id="emi-rate" label="Interest rate" kn="ಬಡ್ಡಿ ದರ" suffix="% a year"
            value={rate} min={RATE_MIN} max={RATE_MAX} step={0.05} onChange={setRate}
          />
          <Control
            id="emi-years" label="Loan period" kn="ಸಾಲದ ಅವಧಿ" suffix="years" whole
            value={years} min={1} max={t.maxYears} step={1} onChange={setYears}
          />
        </div>

        <div className="emi-result">
          <div aria-live="polite">
            <span className="emi-label">Monthly EMI <small className="kn">ಮಾಸಿಕ ಕಂತು</small></span>
            <strong className="emi-value">{rupees(emi)}</strong>
          </div>
          <div className="emi-bar" role="img" aria-label={parts.map((x) => `${x.name} ${rupees(x.amount)}, ${x.pct}%`).join('; ')}>
            {parts.map((x) => (
              <span key={x.key} className={`emi-part ${x.key}`} style={{ flexGrow: x.amount }} title={`${x.name}: ${rupees(x.amount)} (${x.pct}%)`}>
                {x.pct >= 14 && `${x.pct}%`}
              </span>
            ))}
          </div>
          <dl className="emi-sums">
            <div><dt><i className="emi-dot principal" />Loan amount <small className="kn">ಅಸಲು</small></dt><dd>{rupees(loan)}</dd></div>
            <div><dt><i className="emi-dot interest" />Total interest <small className="kn">ಒಟ್ಟು ಬಡ್ಡಿ</small></dt><dd>{rupees(interest)}</dd></div>
            <div className="emi-total"><dt>Total you repay <small className="kn">ಒಟ್ಟು ಮರುಪಾವತಿ</small></dt><dd>{rupees(total)}</dd></div>
          </dl>
          <p className="help">Banks usually want all your EMIs within about half of your take-home pay. For this loan, that’s take-home pay of about <b>{rupees(Math.ceil((emi * 2) / 1000) * 1000)}</b> a month.</p>
        </div>
      </div>

      <details className="emi-years" onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>{bi('Year by year', 'ವರ್ಷವಾರು ವಿವರ')}</summary>
        <div className="emi-table-wrap">
          <table className="emi-table">
            <thead>
              <tr>
                <th scope="col">Year <small className="kn">ವರ್ಷ</small></th>
                <th scope="col">Principal <small className="kn">ಅಸಲು</small></th>
                <th scope="col">Interest <small className="kn">ಬಡ್ಡಿ</small></th>
                <th scope="col">Still owed <small className="kn">ಬಾಕಿ</small></th>
              </tr>
            </thead>
            <tbody>
              {plan.map((r) => (
                <tr key={r.year}>
                  <th scope="row">{r.year}</th>
                  <td>{formatPrice(Math.round(r.principal))}</td>
                  <td>{formatPrice(Math.round(r.interest))}</td>
                  <td>{formatPrice(Math.round(r.balance))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="help">An estimate on monthly reducing balance, as banks calculate it. The rate is an example: your bank sets the final rate and amount. Stamp duty, registration and bank fees are extra, and the loan doesn’t cover them.</p>
    </section>
  );
}
