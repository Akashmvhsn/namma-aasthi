/*
 * Home-loan maths the way Indian banks do it: monthly reducing balance, equal instalments.
 *
 * RBI caps how much of the price a bank may lend, by size of the loan (stamp duty and
 * registration don't count towards the price):
 *   loan up to ₹30 lakh: 90%, up to ₹75 lakh: 80%, above ₹75 lakh: 75%.
 */
const LTV_SLABS = [
  { above: 0, upTo: 3000000, share: 0.9 },
  { above: 3000000, upTo: 7500000, share: 0.8 },
  { above: 7500000, upTo: Infinity, share: 0.75 },
];

export const LOAN_STEP = 10000;
export const MIN_LOAN = 100000;
export const RATE_MIN = 5;
export const RATE_MAX = 16;

const roundDown = (n) => Math.floor(n / LOAN_STEP) * LOAN_STEP;

/**
 * Starting values by kind of property. The buyer can change all of them.
 * `rate` is only an example: bank rates move with the RBI repo rate, so review it now and then.
 * (December 2026: home loans roughly 7.5% to 9%, plot loans a little more.)
 */
const HOME = { kind: 'home', rate: 8.5, years: 20, maxYears: 30, share: 0.8, maxShare: 0.9 };
const PLOT = { kind: 'plot', rate: 9, years: 15, maxYears: 20, share: 0.7, maxShare: 0.8 };
const FARM = { kind: 'farm', rate: 10, years: 10, maxYears: 15, share: 0.7, maxShare: 0.75 };
const TERMS = { plot: PLOT, commercial: PLOT, agricultural: FARM };

/** The most a bank may lend on this price. */
export function maxLoan(price, maxShare = 0.9) {
  const best = LTV_SLABS.map(({ above, upTo, share }) => {
    const loan = Math.min(price * Math.min(share, maxShare), upTo);
    return loan > above ? loan : 0;
  });
  return roundDown(Math.max(...best));
}

/** Loan terms for an ad, or null when a loan makes no sense (rent, lease, sold, tiny price). */
export function loanTerms(p) {
  if (p?.listingType !== 'sale' || p.status === 'sold') return null;
  const terms = TERMS[p.category] || HOME;
  const max = maxLoan(p.price, terms.maxShare);
  if (!(max >= MIN_LOAN)) return null;
  return { ...terms, max, loan: Math.max(MIN_LOAN, Math.min(max, roundDown(p.price * terms.share))) };
}

/** EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), r = yearly rate ÷ 12, n = months. */
export function emiOf(loan, rate, years) {
  const n = Math.round(years * 12);
  const r = rate / 1200;
  if (!r) return loan / n;
  const growth = (1 + r) ** n;
  return (loan * r * growth) / (growth - 1);
}

/** Principal and interest paid in each year, and what is still owed at the end of it. */
export function yearlyPlan(loan, rate, years) {
  const emi = emiOf(loan, rate, years);
  const r = rate / 1200;
  const rows = [];
  let balance = loan;
  for (let year = 1; year <= years; year += 1) {
    let interest = 0;
    let principal = 0;
    for (let m = 0; m < 12; m += 1) {
      const due = balance * r;
      interest += due;
      principal += emi - due;
      balance -= emi - due;
    }
    rows.push({ year, principal, interest, balance: Math.max(0, balance) });
  }
  return rows;
}
