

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
          <h2 className="card-title">{t('login', 'Login')}</h2>
        </div>
      
        <form onSubmit={handleSubmit}>
         
          <div className="login-fields-row">

  <div className="mb-3 login-field">
    <label className="form-label">
      {t('email','Email')}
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
      {t('password','Password')}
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
            <i className="fas fa-sign-in-alt me-2"></i>{t('login', 'Login')}
          </button>
          <div className="text-center mt-3">
            <button
              type="button"
              className="btn btn-link forgot-password-link"
              onClick={() => setShowModal(true)}
            >
              {t('forgotPassword.title','Forgot Password')}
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
                <h5 className="modal-title">{t('resetPassword','Reset Password')}</h5>
                <button
                  type="button"
                  className="btn-close btn"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleResetSubmit}>
                  <div className="mb-3">
                    <label className="form-label">{t('email','Email')}</label>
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
                    <i className="fas fa-paper-plane me-2"></i>{t('submit','Submit')}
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

        <a
          href="https://mokamu.com"
          target="_blank"
          rel="noopener noreferrer"
          className="mokamu-brand__link"
          aria-label="Explore Mokamu website"
        >
          Explore Mokamu
          <i className="fas fa-arrow-up-right-from-square ms-1"></i>
        </a>
      </div>


    </div>
  );
}

export default Login;
