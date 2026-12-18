import { BUDGETS } from '../data/constants.js';
import { formatPrice } from '../utils/format.js';
import { useFeatures } from '../context/FeaturesContext.jsx';

/**
 * "Under ₹5 Lakh", "Under ₹10 Lakh"… capsules (monthly amounts when looking for rent).
 * onPick(max) gets the new upper limit as a string, or '' when the chosen capsule is tapped again.
 */
export default function BudgetChips({ listingType, minPrice, maxPrice, onPick }) {
  const { on } = useFeatures();
  if (!on('budgetChips')) return null;
  const rent = listingType === 'rent';
  return (
    <div className="chips chips-sm budget-chips">
      {(rent ? BUDGETS.rent : BUDGETS.buy).map((v) => {
        const on = !minPrice && Number(maxPrice) === v;
        return (
          <button type="button" key={v} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => onPick(on ? '' : String(v))}>
            Under {formatPrice(v)}{rent ? '/month' : ''}
          </button>
        );
      })}
    </div>
  );
}
