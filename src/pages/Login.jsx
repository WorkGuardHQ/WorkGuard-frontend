

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  saveToken,
  saveTenantTimezone,
} from "../helpers/tokenHelper";

// import BsToast from 'bootstrap/js/dist/toast';
import { useToast } from '../context/ToastContext';

import { apiPost } from '../helpers/api';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import '../style/Login.css';
import logo from '../assets/loginlogo.png';
import mokamuLogo from '../assets/mokamu-logo.png';
function Login() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [resetEmail, setResetEmail] = useState('');
  // const [error, setError] = useState('');
  // const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
const { showToast } = useToast();
//   useEffect(() => {
//     // if (window.bootstrap && window.bootstrap.Toast && (error || success)) {
//     if (error || success) {
//       const toastElList = [].slice.call(document.querySelectorAll('.toast'));
//       toastElList.forEach((toastEl) => {
//         // new window.bootstrap.Toast(toastEl, { autohide: true, delay: 5000 }).show();
//         new BsToast(toastEl, {
//   autohide: true,
//   delay: 5000
// }).show();
//       });
//     }
//   }, [error, success]);

// console.log(window.location.origin);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleResetEmailChange = (e) => {
    setResetEmail(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiPost('/auth/login', formData);
      saveToken(res.data.token);

saveTenantTimezone(
  res.data.tenantTimezone
);
window.dispatchEvent(new Event("auth-changed"));

      // localStorage.setItem('token', res.data.token);
      // navigate('/profile/me');
      navigate('/attendance');
      } catch (err) {
  showToast(
    'error',
    err.response?.data?.message || t('loginFailed')
  );
}
};
  //   } catch (err) {
  //     setError(err.response?.data?.message || t('loginFailed'));
  //   }
  // };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiPost('/auth/forgot-password', { email: resetEmail });
      // setSuccess(res.data.message || t('resetSuccess'));
      showToast(
  'success',
  res.data.message || t('resetSuccess')
);
      setResetEmail('');
      setShowModal(false);
      } catch (err) {
  showToast(
    'error',
    err.response?.data?.message || t('resetFailed')
  );
}
  };
  //   } catch (err) {
  //     setError(err.response?.data?.message || t('resetFailed'));
  //   }
  // };
useEffect(() => {
  document.body.classList.add('login-page');
  return () => document.body.classList.remove('login-page');
}, []);

  return (
    <div className="login-container bg-gradient-login">
      <div className="glass-card p-4 login-card animate-fade-in">
        <div className="text-center mb-4">
                    <img src={logo} alt="WorkGuard HR" className="  mb-3 logo" style={{ width: '14rem', height: 'auto' }} />
          
          <div className="logo-fallback" style={{ display: 'none' }}>
            WorkGuard
          </div>
          <h2 className="card-title">{t('login')}</h2>
        </div>
        {/* {error && (
          <div className="toast-container position-fixed top-0 end-0 p-3">
            <div className="toast show toast-error" role="alert" aria-live="assertive" aria-atomic="true">
              <div className="toast-header toast-error text-white">
                <i className="fas fa-exclamation-triangle me-2"></i>
                <strong className="me-auto">{t('error')}</strong>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setError('')}
                ></button>
              </div>
              <div className="toast-body">{error}</div>
            </div>
          </div>
        )}
        {success && (
          <div className="toast-container position-fixed top-0 end-0 p-3">
            <div className="toast show toast-success" role="alert" aria-live="assertive" aria-atomic="true">
              <div className="toast-header toast-success text-white">
                <i className="fas fa-check-circle me-2"></i>
                <strong className="me-auto">{t('success')}</strong>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSuccess('')}
                ></button>
              </div>
              <div className="toast-body">{success}</div>
            </div>
          </div>
        )} */}
        <form onSubmit={handleSubmit}>
          {/* <div className="mb-3">
            <label className="form-label">{t('email')}</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-envelope"></i>
              </span>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="form-control glow-input"
                required
              />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label">{t('password')}</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-lock"></i>
              </span>
             <input
  type={showPassword ? 'text' : 'password'}
  name="password"
  value={formData.password}
  onChange={handleInputChange}
  className="form-control glow-input"
  required
/>
              <button
  type="button"
  className="input-group-text"
  onClick={() => setShowPassword(!showPassword)}
  style={{ cursor: 'pointer' }}
>
  <i
    className={`fas ${
      showPassword ? 'fa-eye-slash' : 'fa-eye'
    }`}
  ></i>
</button>
            </div>
          </div> */}

          <div className="login-fields-row">

  <div className="mb-3 login-field">
    <label className="form-label">
      {t('email')}
    </label>

    <div className="input-group">
      <span className="input-group-text">
        <i className="fas fa-envelope"></i>
      </span>

      <input
        type="email"
        name="email"
        value={formData.email}
        onChange={handleInputChange}
        className="form-control glow-input"
        required
      />
    </div>
  </div>


  <div className="mb-3 login-field">
    <label className="form-label">
      {t('password')}
    </label>

    <div className="input-group">

      <span className="input-group-text">
        <i className="fas fa-lock"></i>
      </span>

      <input
        type={showPassword ? 'text' : 'password'}
        name="password"
        value={formData.password}
        onChange={handleInputChange}
        className="form-control glow-input"
        required
      />

      <button
        type="button"
        className="input-group-text"
        onClick={() => setShowPassword(!showPassword)}
        style={{ cursor: 'pointer' }}
      >
        <i
          className={`fas ${
            showPassword ? 'fa-eye-slash' : 'fa-eye'
          }`}
        ></i>
      </button>

    </div>
  </div>

</div>

          <button type="submit" className="btn btn-success w-100 animate-button">
            <i className="fas fa-sign-in-alt me-2"></i>{t('login')}
          </button>
          <div className="text-center mt-3">
            <button
              type="button"
              className="btn btn-link forgot-password-link"
              onClick={() => setShowModal(true)}
            >
              {t('forgotPassword.title')}
            </button>
          </div>
        </form>
        <div
          className={`modal fade ${showModal ? 'show d-block' : ''}`}
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content glass-card">
              <div className="modal-header">
                <h5 className="modal-title">{t('resetPassword')}</h5>
                <button
                  type="button"
                  className="btn-close btn"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleResetSubmit}>
                  <div className="mb-3">
                    <label className="form-label">{t('email')}</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="fas fa-envelope"></i>
                      </span>
                      <input
                        type="email"
                        value={resetEmail}
                        onChange={handleResetEmailChange}
                        className="form-control glow-input"
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-success w-100 animate-button">
                    <i className="fas fa-paper-plane me-2"></i>{t('submit')}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

    
        
      </div>
                
      <div className="mokamu-brand">
  
  <span className="powered-by-text">Powered by</span>
  <img
    src={mokamuLogo}
    alt="Mokamu - Technology That Moves Business"
    className="mokamu-brand__logo"
  />
</div>

    </div>
  );
}

export default Login;
