import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearAuthError } from '../store/slices/authSlice';
import { loadCaptchaEnginge, LoadCanvasTemplate, validateCaptcha } from 'react-simple-captcha';
import { toast } from 'react-toastify';
import styles from './Login.module.scss';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error, token, user } = useSelector((state) => state.auth);
  
  const [showPassword, setShowPassword] = useState(false);
  const [captchaVal, setCaptchaVal] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm();

  // Initialize Captcha Engine on mount
  useEffect(() => {
    loadCaptchaEnginge(6, '#f2f4f7', '#0e1a28');
    dispatch(clearAuthError());
  }, [dispatch]);

  // Handle successful login redirect
  useEffect(() => {
    if (token && user) {
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [token, user, navigate]);

  // Show backend error if any
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAuthError());
    }
  }, [error, dispatch]);

  const onSubmit = async (data) => {
    setCaptchaError('');
    
    // Validate Captcha
    if (!validateCaptcha(captchaVal)) {
      setCaptchaError('Captcha code does not match');
      toast.error('Invalid Captcha');
      // Reload captcha
      setCaptchaVal('');
      loadCaptchaEnginge(6, '#f2f4f7', '#0e1a28');
      return;
    }

    dispatch(loginUser({
      loginId: data.email, // can be email or mobile
      password: data.password,
      captchaVerified: true
    }));
  };

  return (
    <div className={styles.loginContainer}>
      {/* Left Side: Banner illustration */}
      <div className={styles.leftSide}>
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKbtz8DM7bn5ldsoRidOZoxpIlVk9D75qqb1-rfgN88ZMx-83ccNhqOLQ5paOM-CZSn90Hb7hyLlhYR9nXGC81oI6WVVbFNTUV-apCpIWwsoJLjqqCU_2Tu158oeD4zg91Cd6PhgYKuYevZE-BeAqP14dlrpskIybvOWJ81e1D0YW6SBz0NqzuOTQvl0Abw9wspKetVnlGb4mcpPAztf9evWGzltYYKqSyuGgGhzjCCNPW-Ja3whSBR_AOAHPL73VHtobE57VGIyl3"
          alt="MarketPlace Premium Shopping"
          className={styles.bannerImg}
        />
        <div className={styles.bannerOverlay}></div>
        <div className={styles.bannerText}>
          <h1 className={styles.bannerTitle}>MarketPlace</h1>
          <p className={styles.bannerDesc}>Your trusted destination for quality and value.</p>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className={styles.rightSide}>
        <div className={styles.formWrapper}>
          {/* Mobile view only header */}
          <div className={styles.mobileHeader}>
            <h1 className={styles.mobileTitle}>MarketPlace</h1>
          </div>

          <div className={styles.headerArea}>
            <h2 className={styles.title}>Welcome back</h2>
            <p className={styles.subtitle}>Please enter your details to sign in.</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            {/* Email/Mobile field */}
            <div>
              <label htmlFor="email" className={styles.label}>
                Email or Mobile Number
              </label>
              <div className={styles.inputWrapper}>
                <input
                  id="email"
                  type="text"
                  placeholder="Enter your email or mobile"
                  className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                  {...register('email', {
                    required: 'Email or Mobile number is required',
                  })}
                />
                {errors.email && (
                  <p className={styles.errorMessage}>{errors.email.message}</p>
                )}
              </div>
            </div>

            {/* Password field */}
            <div>
              <label htmlFor="password" className={styles.label}>
                Password
              </label>
              <div className={styles.inputWrapper}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={styles.eyeButton}
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
                {errors.password && (
                  <p className={styles.errorMessage}>{errors.password.message}</p>
                )}
              </div>
            </div>

            {/* Remember Me and Forgot Password */}
            <div className={styles.optionsRow}>
              <label className={styles.rememberMe}>
                <input type="checkbox" className={styles.checkbox} {...register('rememberMe')} />
                Remember me
              </label>
              <Link to="/forgot-password" className={styles.forgotLink}>
                Forgot password?
              </Link>
            </div>

            {/* React Simple Captcha */}
            <div className={styles.captchaBox}>
              <div className={styles.captchaRow}>
                <div className={styles.captchaContainer}>
                  <LoadCanvasTemplate reloadText="Refresh" />
                </div>
              </div>
              <input
                type="text"
                placeholder="Enter Captcha Value"
                value={captchaVal}
                onChange={(e) => setCaptchaVal(e.target.value)}
                className={`${styles.input} ${captchaError ? styles.inputError : ''}`}
                style={{ height: '40px' }}
                required
              />
              {captchaError && (
                <p className={styles.errorMessage}>{captchaError}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={styles.submitBtn}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className={styles.signupPrompt}>
            Don't have an account?
            <Link to="/register" className={styles.signupLink}>
              Sign up
            </Link>
          </div>
        </div>

        {/* Footer Links */}
        <div className={styles.footerLinks}>
          <span className={styles.footerLink}>Privacy Policy</span>
          <span className={styles.footerLink}>Terms of Service</span>
          <span className={styles.footerLink}>Help Center</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
