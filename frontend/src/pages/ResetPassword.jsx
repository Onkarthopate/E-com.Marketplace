import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { resetPassword, clearAuthError } from '../store/slices/authSlice';
import { toast } from 'react-toastify';
import styles from './ForgotPassword.module.scss'; // Reuse forgot password layout styles

const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Get email and verified OTP from state
  const { email, otp } = location.state || {};

  const { loading, error, resetSuccess } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const watchPassword = watch('password', '');

  // Redirect to Forgot Password if not coming from verified step
  useEffect(() => {
    if (!email || !otp) {
      toast.error('Session expired. Please request OTP again.');
      navigate('/forgot-password');
    }
  }, [email, otp, navigate]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAuthError());
    }
  }, [error, dispatch]);

  // Handle redirect on success
  useEffect(() => {
    if (resetSuccess) {
      toast.success('Password reset successful! Please login with your new password.');
      navigate('/login');
    }
  }, [resetSuccess, navigate]);

  const onSubmit = (data) => {
    dispatch(
      resetPassword({
        email,
        otp,
        password: data.password,
        confirmPassword: data.confirmPassword,
      })
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Reset Password</h1>
        <p className={styles.subtitle}>
          Please enter your new password below to secure your account.
        </p>
        <div className={styles.progressDots}>
          <div className={styles.dot}></div>
          <div className={styles.dot}></div>
          <div className={`${styles.dot} ${styles.activeDot}`}></div>
        </div>
        <span className={styles.stepText}>Step 3 of 3</span>
      </div>

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
        {/* Password */}
        <div>
          <label htmlFor="password" className={styles.label}>
            New Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
            {...register('password', {
              required: 'New password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters',
              },
            })}
          />
          {errors.password && (
            <p className={styles.errorMessage}>{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className={styles.label}>
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) =>
                value === watchPassword || 'Passwords do not match',
            })}
          />
          {errors.confirmPassword && (
            <p className={styles.errorMessage}>{errors.confirmPassword.message}</p>
          )}
        </div>

        <button type="submit" disabled={loading} className={styles.submitBtn}>
          {loading ? 'Resetting Password...' : 'Reset Password'}
        </button>
      </form>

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

export default ResetPassword;
