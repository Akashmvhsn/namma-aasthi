import { FaExclamationTriangle } from 'react-icons/fa';

/*
 * "Namma Aasthi never asks for money" disclaimer: next to the seller's call/chat buttons,
 * at the top of every chat, and in the footer.
 * English is always shown; the Kannada line is hidden when the visitor switches to English.
 */
const EN = 'Namma Aasthi will never ask you for any payment. Please be careful before making any advance payment. Namma Aasthi is not responsible for any transactions.';
const KN = 'ನಮ್ಮ ಆಸ್ತಿ ಎಂದಿಗೂ ನಿಮ್ಮಿಂದ ಹಣ ಕೇಳುವುದಿಲ್ಲ. ಮುಂಗಡ ಹಣ ಪಾವತಿಸುವ ಮೊದಲು ಎಚ್ಚರ ವಹಿಸಿ. ಯಾವುದೇ ಹಣಕಾಸು ವ್ಯವಹಾರಗಳಿಗೆ ನಮ್ಮ ಆಸ್ತಿ ಹೊಣೆಯಲ್ಲ.';

/** variant: 'box' (ad page), 'chat' (top of a conversation) or 'footer'. */
export default function PaymentNotice({ variant = 'box' }) {
  return (
    <div className={`pay-notice pay-notice--${variant}`} role="note">
      <FaExclamationTriangle className="pay-notice-icon" aria-hidden="true" />
      <div>
        <strong>Disclaimer <small className="kn">ಸೂಚನೆ</small></strong>
        <p>{EN}</p>
        <p className="kn">{KN}</p>
      </div>
    </div>
  );
}
