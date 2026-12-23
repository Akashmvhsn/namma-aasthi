import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaFileContract } from 'react-icons/fa';
import { useFeatures } from '../context/FeaturesContext.jsx';

/*
 * "Namma Aasthi never asks for money" disclaimer: next to the seller's call/chat buttons,
 * at the top of every chat, and in the footer.
 * English is always shown; the Kannada line is hidden when the visitor switches to English.
 */
const EN = 'Namma Aasthi will never ask you for any payment. Please be careful before making any advance payment. Namma Aasthi is not responsible for any transactions.';
const KN = 'ನಮ್ಮ ಆಸ್ತಿ ಎಂದಿಗೂ ನಿಮ್ಮಿಂದ ಹಣ ಕೇಳುವುದಿಲ್ಲ. ಮುಂಗಡ ಹಣ ಪಾವತಿಸುವ ಮೊದಲು ಎಚ್ಚರ ವಹಿಸಿ. ಯಾವುದೇ ಹಣಕಾಸು ವ್ಯವಹಾರಗಳಿಗೆ ನಮ್ಮ ಆಸ್ತಿ ಹೊಣೆಯಲ್ಲ.';

/**
 * variant: 'box' (ad page), 'chat' (top of a conversation) or 'footer'.
 * docs: { for: 'sale' | 'rent' | 'lease', type: category } adds a link to the documents guide for that kind of deal.
 */
export default function PaymentNotice({ variant = 'box', docs }) {
  const { on } = useFeatures();
  const docsLink = docs && on('docGuide')
    ? `/documents?${new URLSearchParams({ for: docs.for || 'sale', ...(docs.type ? { type: docs.type } : {}) })}`
    : null;
  return (
    <div className={`pay-notice pay-notice--${variant}`} role="note">
      <FaExclamationTriangle className="pay-notice-icon" aria-hidden="true" />
      <div>
        <strong>Disclaimer <small className="kn">ಸೂಚನೆ</small></strong>
        <p>{EN}</p>
        <p className="kn">{KN}</p>
        {docsLink && (
          <Link to={docsLink} className="pay-notice-docs">
            <FaFileContract aria-hidden="true" />
            <span>Documents to check before paying&nbsp;→<span className="kn">ಪಾವತಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಬೇಕಾದ ದಾಖಲೆಗಳು</span></span>
          </Link>
        )}
      </div>
    </div>
  );
}
