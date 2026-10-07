

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { apiPost } from '../helpers/api';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import '../style/Login.css';
import logo from '../assets/logo.png';
import { useToast } from '../context/ToastContext';
// import BsToast from 'bootstrap/js/dist/toast';

function ForgotPassword() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  // const [message, setMessage] = useState('');
  // const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);


  useEffect(() => {
  document.body.classList.add('login-page');
  return () => document.body.classList.remove('login-page');
}, []);



const handleSubmit = async (e) => {
  e.preventDefault();

  if (!email) {
    showToast(
      'error',
      t('forgotPassword.emailRequired')
    );
    return;
  }

  try {
    setLoading(true);

    const response = await apiPost('/auth/forgot-password', { email });

    showToast(
      'success',
      response.data?.message || t('forgotPassword.successMessage')
    );

    setEmail('');
  } catch (err) {
    console.error('Forgot password error:', err);

    showToast(
      'error',
      err.response?.data?.message || t('forgotPassword.errorMessage')
    );
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="login-container bg-gradient-login">
      <div className="glass-card p-4 login-card animate-fade-in">
        <div className="text-center mb-4">
              <img
  src={logo}
  alt="WorkGuard"
  className="login-logo"
/>
          <div className="logo-fallback" style={{ display: 'none' }}>
            WorkGuard
          </div>
          <h2 className="card-title">{t('forgotPassword.title')}</h2>
          <p className="text-muted">
            {t('forgotPassword.description')}
          </p>
        </div>

        
      

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">
              <i className="fas fa-envelope me-2"></i>
              {t('forgotPassword.emailLabel')}
            </label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-envelope"></i>
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-control glow-input"
                placeholder={t('forgotPassword.emailPlaceholder')}
                required
                disabled={loading}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary w-100 animate-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                {t('forgotPassword.sending')}
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane me-2"></i>
                {t('forgotPassword.submitButton')}
              </>
            )}
          </button>

          <div className="text-center mt-3">
            <Link to="/login" className="btn btn-link">
              <i className="fas fa-arrow-left me-1"></i>
              {t('forgotPassword.backToLogin')}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;