import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { bi } from '../context/LangContext.jsx';

/**
 * Returns a guard: requireLogin(reason) → true if logged in, otherwise sends the
 * user to /login and brings them back to the current page afterwards.
 */
export function useRequireLogin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(
    (reason = 'Please login to continue') => {
      if (user) return true;
      toast(`🔐 ${bi(reason, 'ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಆಗಿ')}`, { id: 'login-required' });
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return false;
    },
    [user, navigate, location]
  );
}
