import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { fetchCart, clearCart } from '../store/slices/cartSlice';
import styles from './Navbar.module.scss';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { token, user } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  const [searchVal, setSearchVal] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(fetchCart());
    } else {
      dispatch(clearCart());
    }
  }, [token, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchVal.trim())}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    setDropdownOpen(false);
    navigate('/login');
  };

  const getCartCount = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  };

  // Determine active category class
  const searchParams = new URLSearchParams(location.search);
  const activeCategory = searchParams.get('category');

  const categories = [
    { name: 'Electronics', path: '/products?category=Electronics' },
    { name: 'Fashion', path: '/products?category=Fashion' },
    { name: 'Home & Garden', path: '/products?category=Home%20%26%20Garden' },
    { name: 'Groceries', path: '/products?category=Groceries' },
    { name: 'Sports', path: '/products?category=Sports' },
  ];

  return (
    <nav className={styles.navContainer}>
      <div className={styles.navInner}>
        {/* Left Side: Brand Logo & Links */}
        <div className={styles.logoArea}>
          <Link to="/" className={styles.logo}>
            MarketPlace
          </Link>
          <div className={styles.navLinks}>
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={cat.path}
                className={`${styles.navLink} ${
                  activeCategory === cat.name ? styles.active : ''
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Right Side: Search & Actions */}
        <div className={styles.navActions}>
          <form className={styles.searchArea} onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className={styles.searchInput}
            />
            <button type="submit" className={styles.searchBtn}>
              <span className="material-symbols-outlined">search</span>
            </button>
          </form>

          {/* Action Buttons */}
          <button
            onClick={() => navigate(token ? '/profile?tab=wishlist' : '/login')}
            className={styles.iconBtn}
            title="Wishlist"
          >
            <span className="material-symbols-outlined">favorite</span>
          </button>

          <button
            onClick={() => navigate(token ? '/cart' : '/login')}
            className={styles.iconBtn}
            title="Cart"
          >
            <span className="material-symbols-outlined">shopping_cart</span>
            {getCartCount() > 0 && (
              <span className={styles.cartBadge}>{getCartCount()}</span>
            )}
          </button>

          {/* Account Dropdown */}
          <div className={styles.userMenu}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className={styles.iconBtn}
              title="Account"
            >
              <span className="material-symbols-outlined">person</span>
            </button>

            {dropdownOpen && (
              <div
                className={styles.dropdownMenu}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                {token ? (
                  <>
                    <div style={{ padding: '8px 16px', fontWeight: '600', fontSize: '13px', color: '#002b68' }}>
                      Hi, {user?.name || 'User'}
                    </div>
                    <div className={styles.dropdownDivider}></div>
                    <Link
                      to="/profile"
                      className={styles.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                        account_circle
                      </span>
                      My Profile
                    </Link>
                    <Link
                      to="/order-history"
                      className={styles.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                        local_shipping
                      </span>
                      My Orders
                    </Link>
                    {user?.role === 'admin' && (
                      <Link
                        to="/admin"
                        className={styles.dropdownItem}
                        onClick={() => setDropdownOpen(false)}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                          admin_panel_settings
                        </span>
                        Admin Panel
                      </Link>
                    )}
                    <div className={styles.dropdownDivider}></div>
                    <button onClick={handleLogout} className={styles.dropdownItem} style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                        logout
                      </span>
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className={styles.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className={styles.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
