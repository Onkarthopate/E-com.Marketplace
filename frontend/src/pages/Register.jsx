import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../store/slices/authSlice';
import { toast } from 'react-toastify';
import styles from './Register.module.scss';

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordVal, setPasswordVal] = useState('');
  const [strength, setStrength] = useState({ text: '', width: '0%', color: '#ba1a1a' });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  // Watch password field to validate match and calculate strength
  const watchPassword = watch('password', '');

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  // Compute password strength on password input change
  useEffect(() => {
    if (watchPassword.length === 0) {
      setStrength({ text: '', width: '0%', color: '#ba1a1a' });
    } else if (watchPassword.length < 6) {
      setStrength({ text: 'Weak', width: '33%', color: '#ba1a1a' });
    } else if (watchPassword.length < 10) {
      setStrength({ text: 'Medium', width: '66%', color: '#fb641b' });
    } else {
      setStrength({ text: 'Strong', width: '100%', color: '#002b68' });
    }
  }, [watchPassword]);

  // Handle errors from backend
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAuthError());
    }
  }, [error, dispatch]);

  const onSubmit = async (data) => {
    if (!data.terms) {
      toast.warning('Please accept the Terms of Service and Privacy Policy');
      return;
    }

    const res = await dispatch(registerUser({
      name: data.fullName,
      username: data.username,
      email: data.email,
      mobile: data.mobile,
      dob: data.dob,
      gender: data.gender === 'male' ? 'Male' : data.gender === 'female' ? 'Female' : 'Other',
      password: data.password,
      confirmPassword: data.confirmPassword,
    }));

    if (registerUser.fulfilled.match(res)) {
      toast.success(res.payload.message || 'Registration successful! Please login.');
      navigate('/login');
    }
  };

  return (
    <div className={styles.registerContainer}>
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
          <div className={styles.headerArea}>
            <h1 className={styles.title}>Create an Account</h1>
            <p className={styles.subtitle}>Join MarketPlace today to start shopping.</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <div className={styles.formGrid}>
              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className={styles.label}>
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                  {...register('fullName', { required: 'Full name is required' })}
                />
                {errors.fullName && (
                  <p className={styles.errorMessage}>{errors.fullName.message}</p>
                )}
              </div>

              {/* Username */}
              <div>
                <label htmlFor="username" className={styles.label}>
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  placeholder="johndoe123"
                  className={`${styles.input} ${errors.username ? styles.inputError : ''}`}
                  {...register('username', {
                    required: 'Username is required',
                    minLength: {
                      value: 4,
                      message: 'Username must be at least 4 characters',
                    },
                  })}
                />
                {errors.username && (
                  <p className={styles.errorMessage}>{errors.username.message}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className={styles.label}>
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                  {...register('email', {
                    required: 'Email address is required',
                    pattern: {
                      value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                      message: 'Please enter a valid email address',
                    },
                  })}
                />
                {errors.email && (
                  <p className={styles.errorMessage}>{errors.email.message}</p>
                )}
              </div>

              {/* Mobile */}
              <div>
                <label htmlFor="mobile" className={styles.label}>
                  Mobile Number
                </label>
                <input
                  id="mobile"
                  type="tel"
                  placeholder="9876543210"
                  className={`${styles.input} ${errors.mobile ? styles.inputError : ''}`}
                  {...register('mobile', {
                    required: 'Mobile number is required',
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: 'Please enter a valid 10-digit mobile number',
                    },
                  })}
                />
                {errors.mobile && (
                  <p className={styles.errorMessage}>{errors.mobile.message}</p>
                )}
              </div>

              {/* DOB */}
              <div>
                <label htmlFor="dob" className={styles.label}>
                  Date of Birth
                </label>
                <input
                  id="dob"
                  type="date"
                  className={`${styles.input} ${errors.dob ? styles.inputError : ''}`}
                  {...register('dob', { required: 'Date of birth is required' })}
                />
                {errors.dob && (
                  <p className={styles.errorMessage}>{errors.dob.message}</p>
                )}
              </div>

              {/* Gender */}
              <div>
                <label htmlFor="gender" className={styles.label}>
                  Gender
                </label>
                <select
                  id="gender"
                  className={`${styles.select} ${errors.gender ? styles.inputError : ''}`}
                  defaultValue=""
                  {...register('gender', { required: 'Gender is required' })}
                >
                  <option value="" disabled>
                    Select Gender
                  </option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non-binary">Non-binary</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
                {errors.gender && (
                  <p className={styles.errorMessage}>{errors.gender.message}</p>
                )}
              </div>
            </div>

            {/* Password Section */}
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
              </div>
              {errors.password && (
                <p className={styles.errorMessage}>{errors.password.message}</p>
              )}

              {/* Strength Indicator */}
              {watchPassword && (
                <div className={styles.strengthContainer}>
                  <div className={styles.strengthBarWrapper}>
                    <div
                      className={styles.strengthBar}
                      style={{ width: strength.width, backgroundColor: strength.color }}
                    ></div>
                  </div>
                  <span className={styles.strengthText} style={{ color: strength.color }}>
                    {strength.text}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className={styles.label}>
                Confirm Password
              </label>
              <div className={styles.inputWrapper}>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
                  {...register('confirmPassword', {
                    required: 'Please confirm password',
                    validate: (value) =>
                      value === watchPassword || 'Passwords do not match',
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className={styles.eyeButton}
                >
                  <span className="material-symbols-outlined">
                    {showConfirmPassword ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
              </div>
              {errors.confirmPassword && (
                <p className={styles.errorMessage}>{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Terms of Service check */}
            <div className={styles.termsWrapper}>
              <input type="checkbox" id="terms" className={styles.checkbox} {...register('terms')} />
              <label htmlFor="terms" className={styles.termsLabel}>
                I agree to the <span className={styles.termsLink}>Terms of Service</span> and{' '}
                <span className={styles.termsLink}>Privacy Policy</span>.
              </label>
            </div>

            {/* Submit Button */}
            <button type="submit" disabled={loading} className={styles.submitBtn}>
              {loading ? 'Creating Account...' : 'Register'}
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </form>

          <div className={styles.loginPrompt}>
            Already have an account?
            <Link to="/login" className={styles.loginLink}>
              Log in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
