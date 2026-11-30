import { Link } from 'react-router-dom';
import KarnatakaFlag from './KarnatakaFlag.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-band" aria-hidden="true"><span /><span /></div>
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">
            <KarnatakaFlag width={44} />
            <div>
              <strong className="kn">ನಮ್ಮ ಆಸ್ತಿ</strong>
              <span>Namma Aasthi</span>
            </div>
          </div>
          <p className="kn">ಕರುನಾಡಿನ ಮನೆ, ನಿವೇಶನ ಮತ್ತು ಕೃಷಿ ಭೂಮಿಯ ನಂಬಿಕೆಯ ಮಾರುಕಟ್ಟೆ.</p>
          <p>Karnataka’s own marketplace to buy, sell, rent and lease homes, sites and farm land — directly from owners.</p>
        </div>
        <div>
          <h4>Explore <small className="kn">ಅನ್ವೇಷಿಸಿ</small></h4>
          <Link to="/properties?listingType=sale">Buy · ಖರೀದಿ</Link>
          <Link to="/properties?listingType=rent">Rent · ಬಾಡಿಗೆ</Link>
          <Link to="/properties?listingType=lease">Lease · ಭೋಗ್ಯ</Link>
          <Link to="/properties?category=agricultural">Farm land · ಕೃಷಿ ಭೂಮಿ</Link>
          <Link to="/properties?category=plot">Sites · ನಿವೇಶನ</Link>
        </div>
        <div>
          <h4>Popular cities <small className="kn">ನಗರಗಳು</small></h4>
          <Link to="/properties?district=Bengaluru+Urban">Bengaluru · ಬೆಂಗಳೂರು</Link>
          <Link to="/properties?district=Mysuru">Mysuru · ಮೈಸೂರು</Link>
          <Link to="/properties?district=Dharwad">Hubballi-Dharwad · ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ</Link>
          <Link to="/properties?district=Dakshina+Kannada">Mangaluru · ಮಂಗಳೂರು</Link>
          <Link to="/properties?district=Belagavi">Belagavi · ಬೆಳಗಾವಿ</Link>
        </div>
        <div>
          <h4>Sell <small className="kn">ಮಾರಾಟ</small></h4>
          <Link to="/post">Post your property free</Link>
          <Link to="/my-ads">Manage my ads</Link>
          <Link to="/chat">Messages</Link>
          <p className="footer-tip kn">ಮುಂಗಡ ಪಾವತಿಸುವ ಮುನ್ನ ಖಾತಾ, ಪಹಣಿ (RTC), EC ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span className="kn footer-slogan">ಸಿರಿಗನ್ನಡಂ ಗೆಲ್ಗೆ · ಜೈ ಕರ್ನಾಟಕ</span>
        <span>© {new Date().getFullYear()} Namma Aasthi · Made with ❤️ in Karnataka</span>
      </div>
    </footer>
  );
}
