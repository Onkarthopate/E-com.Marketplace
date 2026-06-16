import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { forgotPassword, verifyOtp, clearAuthError, resetForgotPasswordFlow } from '../store/slices/authSlice';
import { toast } from 'react-toastify';
import styles from './ForgotPassword.module.scss';

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, otpSent, otpVerified } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [otpCodes, setOtpCodes] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const otpInputs = useRef([]);

  // Clear state on mount
  useEffect(() => {
    dispatch(resetForgotPasswordFlow());
  }, [dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAuthError());
    }
  }, [error, dispatch]);

  // Handle redirect to Reset Password once OTP is verified
  useEffect(() => {
    if (otpVerified) {
      toast.success('OTP verified successfully!');
      const otpCode = otpCodes.join('');
      navigate('/reset-password', { state: { email, otp: otpCode } });
    }
  }, [otpVerified, navigate, email, otpCodes]);

  // Resend OTP timer
  useEffect(() => {
    if (otpSent && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (otpSent && timeLeft === 0) {
      setCanResend(true);
    }
  }, [otpSent, timeLeft]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    const res = await dispatch(forgotPassword(email));
    if (forgotPassword.fulfilled.match(res)) {
      toast.success('OTP sent to your email address');
      setTimeLeft(30);
      setCanResend(false);
    }
  };

  const handleOtpChange = (e, index) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    const newOtp = [...otpCodes];
    newOtp[index] = val;
    setOtpCodes(newOtp);

    // Auto focus next input
    if (val && index < 5) {
      otpInputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    // Move to previous input on Backspace
    if (e.key === 'Backspace' && !otpCodes[index] && index > 0) {
      otpInputs.current[index - 1].focus();
      const newOtp = [...otpCodes];
      newOtp[index - 1] = '';
      setOtpCodes(newOtp);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    if (pastedData) {
      const newOtp = [...otpCodes];
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i];
      }
      setOtpCodes(newOtp);
      // Focus the last filled input
      const lastIndex = Math.min(pastedData.length - 1, 5);
      otpInputs.current[lastIndex].focus();
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otpCodes.join('');
    if (otpCode.length < 6) {
      toast.error('Please enter the full 6-digit OTP');
      return;
    }

    dispatch(verifyOtp({ email, otp: otpCode }));
  };

  const handleResend = async () => {
    if (!canResend) return;
    const res = await dispatch(forgotPassword(email));
    if (forgotPassword.fulfilled.match(res)) {
      toast.success('New OTP sent successfully!');
      setOtpCodes(['', '', '', '', '', '']);
      setTimeLeft(30);
      setCanResend(false);
      otpInputs.current[0].focus();
    }
  };

  return (
    <div className={styles.container}>
      {!otpSent ? (
        // Step 1: Send OTP
        <>
          <div className={styles.header}>
            <h1 className={styles.title}>Forgot Password</h1>
            <p className={styles.subtitle}>
              Enter your registered email address below, and we will send you a 6-digit OTP code to verify your identity.
            </p>
            <div className={styles.progressDots}>
              <div className={`${styles.dot} ${styles.activeDot}`}></div>
              <div className={styles.dot}></div>
              <div className={styles.dot}></div>
            </div>
            <span className={styles.stepText}>Step 1 of 3</span>
          </div>

          <form className={styles.form} onSubmit={handleEmailSubmit}>
            <div>
              <label htmlFor="email" className={styles.label}>
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
              />
            </div>

            <button type="submit" disabled={loading} className={styles.submitBtn}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        </>
      ) : (
        // Step 2: Verify OTP
        <>
          <div className={styles.header}>
            <h1 className={styles.title}>Verify your email</h1>
            <p className={styles.subtitle}>
              We've sent a 6-digit code to <strong>{email}</strong>. Enter it below to confirm your identity.
            </p>
            <div className={styles.progressDots}>
              <div className={styles.dot}></div>
              <div className={`${styles.dot} ${styles.activeDot}`}></div>
              <div className={styles.dot}></div>
            </div>
            <span className={styles.stepText}>Step 2 of 3</span>
          </div>

          <form className={styles.form} onSubmit={handleOtpSubmit}>
            <div className={styles.otpRow} onPaste={handlePaste}>
              {otpCodes.map((code, index) => (
                <input
                  key={index}
                  type="text"
                  maxLength="1"
                  inputMode="numeric"
                  ref={(el) => (otpInputs.current[index] = el)}
                  value={code}
                  onChange={(e) => handleOtpChange(e, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={styles.otpInput}
                  required
                />
              ))}
            </div>

            <button type="submit" disabled={loading} className={styles.submitBtn}>
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </form>

          {/* Resend Action */}
          <div className={styles.resendText}>
            Didn't receive the code?
            <button
              onClick={handleResend}
              disabled={!canResend}
              className={styles.resendBtn}
            >
              {canResend ? (
                'Resend Code'
              ) : (
                <>
                  Resend in <span>00:{timeLeft.toString().padStart(2, '0')}</span>
                </>
              )}
            </button>
          </div>
        </>
      )}

      {/* Back to Login */}
      <Link to="/login" className={styles.backLink}>
        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
          arrow_back
        </span>
        Back to Login
      </Link>
    </div>
  );
};

export default ForgotPassword;
