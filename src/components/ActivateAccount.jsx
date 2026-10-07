
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { apiPost } from '../helpers/api';
import '../style/Login.css';
import logo from '../assets/loginlogo.png';
function ActivateAccount() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState(null);
  const { token } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();


  useEffect(() => {
  document.body.classList.add('login-page');
  return () => document.body.classList.remove('login-page');
}, []);


  useEffect(() => {
    const validateToken = async () => {
      try {
        await apiPost('/auth/validate-token', { token });
        setTokenValid(true);
      } catch (err) {
        setTokenValid(false);
        setError(err.response?.data?.message || t('activate.invalidToken'));
      }
    };
    if (token) {
      validateToken();
    } else {
      setTokenValid(false);
      setError(t('activate.invalidToken'));
    }
  }, [token, t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      return setError(t('activate.passwordMismatch'));
    }

    if (password.length < 6) {
      return setError(t('activate.passwordMinLength'));
    }

    setLoading(true);
    setError('');

    try {
      await apiPost('/auth/activate', { token, password });
      setSuccess(t('activate.successMessage'));
      setTimeout(() => navigate('/'), 3000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || t('activate.activationFailed');
      if (errorMessage.includes('expired')) {
        setError(t('activate.tokenExpired'));
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  if (tokenValid === null) {
    return <div className="container mt-5 text-center">{t('activate.loading')}</div>;
  }

  if (!tokenValid) {
    return (
      <div className="login-container bg-gradient-login">
        <div className="alert alert-danger">{error}</div>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          {t('activate.backToLogin')}
        </button>
      </div>
    );
  }

  return (
    <div className="login-container bg-gradient-login">
     <div className="glass-card login-card animate-fade-in">
        <div className="card-body">
          <div className="text-center mb-4">
  <img
    src={logo}
    alt="WorkGuard HR"
    className="logo mb-3"
    style={{ width: '20rem', height: '8rem' }}
  />

  <h2 className="card-title">
    <i className="fas fa-user-check me-2"></i>
    {t('activate.title')}
  </h2>
</div>
          {/* <h2 className="card-title text-center mb-4">
            <i className="fas fa-user-check me-2"></i>
            {t('activate.title')}
          </h2> */}
          
          {error && (
            <div className="alert alert-danger" role="alert">
              <i className="fas fa-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}
          
          {success && (
            <div className="alert alert-success" role="alert">
              <i className="fas fa-check-circle me-2"></i>
              {success}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">
                <i className="fas fa-lock me-2"></i>
                {t('activate.password')}
              </label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading || success}
                placeholder={t('activate.passwordPlaceholder')}
              />
              <small className="form-text text-muted">
                {t('activate.passwordHint')}
              </small>
            </div>
            
            <div className="mb-4">
              <label className="form-label">
                <i className="fas fa-lock me-2"></i>
                {t('activate.confirmPassword')}
              </label>
              <input
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading || success}
                placeholder={t('activate.confirmPasswordPlaceholder')}
              />
            </div>
            
            <button 
              type="submit" 
              className="btn btn-primary w-100"
              disabled={loading || success}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  {t('activate.loading')}
                </>
              ) : (
                t('activate.activateButton')
              )}
            </button>
          </form>
          
          <div className="text-center mt-3">
            <button 
              className="btn btn-link"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              {t('activate.backToLogin')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ActivateAccount;