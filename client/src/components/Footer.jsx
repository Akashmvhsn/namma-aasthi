import { Link } from 'react-router-dom';
import { LogoMark } from './SiteLogo.jsx';
import PaymentNotice from './PaymentNotice.jsx';
import { useCanPost, useFeatures } from '../context/FeaturesContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function Footer() {
  const { bi, tr } = useLang();
  const { on, logo } = useFeatures();
  const canPost = useCanPost();
  return (
    <footer className="footer">
      <div className="footer-band" aria-hidden="true"><span /><span /></div>
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">
            <LogoMark logo={logo} width={44} />
            <div>
              <strong className="kn kn-keep">ನಮ್ಮ ಆಸ್ತಿ</strong>
              <span>Namma Aasthi</span>
            </div>
          </div>
          <p className="kn">ಕರುನಾಡಿನ ಮನೆ, ನಿವೇಶನ ಮತ್ತು ಕೃಷಿ ಭೂಮಿಯ ನಂಬಿಕೆಯ ಮಾರುಕಟ್ಟೆ.</p>
          <p>Karnataka’s own marketplace to buy, sell, rent and lease homes, sites and farm land, from owners and agents.</p>
        </div>
        <div>
          <h4>Explore <small className="kn">ಅನ್ವೇಷಿಸಿ</small></h4>
          <Link to="/properties?listingType=sale">{bi('Buy', 'ಖರೀದಿ')}</Link>
          <Link to="/properties?listingType=rent">{bi('Rent', 'ಬಾಡಿಗೆ')}</Link>
          <Link to="/properties?listingType=lease">{bi('Lease', 'ಭೋಗ್ಯ')}</Link>
          <Link to="/properties?category=agricultural">{bi('Farm land', 'ಕೃಷಿ ಭೂಮಿ')}</Link>
          <Link to="/properties?category=plot">{bi('Sites', 'ನಿವೇಶನ')}</Link>
          {on('docGuide') && <Link to="/documents">{bi('Documents to check', 'ದಾಖಲೆ ಮಾರ್ಗದರ್ಶಿ')}</Link>}
        </div>
        <div>
          <h4>Popular cities <small className="kn">ನಗರಗಳು</small></h4>
          <Link to="/properties?district=Bengaluru+Urban">{bi('Bengaluru', 'ಬೆಂಗಳೂರು')}</Link>
          <Link to="/properties?district=Mysuru">{bi('Mysuru', 'ಮೈಸೂರು')}</Link>
          <Link to="/properties?district=Dharwad">{bi('Hubballi-Dharwad', 'ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ')}</Link>
          <Link to="/properties?district=Dakshina+Kannada">{bi('Mangaluru', 'ಮಂಗಳೂರು')}</Link>
          <Link to="/properties?district=Belagavi">{bi('Belagavi', 'ಬೆಳಗಾವಿ')}</Link>
        </div>
        <div>
          <h4>Sell <small className="kn">ಮಾರಾಟ</small></h4>
          {canPost && <Link to="/post">Post your property free</Link>}
          <Link to="/my-ads">Manage my ads</Link>
          {on('chat') && <Link to="/chat">Messages</Link>}
          <p className="footer-tip">
            {tr('Check the Khata, Pahani (RTC) and EC documents before paying any advance.', <span className="kn">ಮುಂಗಡ ಪಾವತಿಸುವ ಮುನ್ನ ಖಾತಾ, ಪಹಣಿ (RTC), EC ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.</span>)}
            {on('docGuide') && <> <Link to="/documents" className="footer-tip-link">{bi('See the list', 'ಪಟ್ಟಿ ನೋಡಿ')} →</Link></>}
          </p>
        </div>
      </div>
      <div className="container footer-disclaimer">
        <PaymentNotice variant="footer" />
      </div>
      <div className="container footer-bottom">
        <span className="footer-slogan">{tr('Victory to glorious Kannada · Jai Karnataka', <span className="kn">ಸಿರಿಗನ್ನಡಂ ಗೆಲ್ಗೆ · ಜೈ ಕರ್ನಾಟಕ</span>)}</span>
        <span>© {new Date().getFullYear()} Namma Aasthi · Made with ❤️ in Karnataka</span>
      </div>
    </footer>
  );
}
