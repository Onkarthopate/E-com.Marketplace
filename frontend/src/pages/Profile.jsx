import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadUserProfile, logout, updateUserProfile, updateAddresses, toggleWishlist } from '../store/slices/authSlice';
import { fetchUserOrders } from '../store/slices/orderSlice';
import { addToCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';
import styles from './Profile.module.scss';

const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, token } = useSelector((state) => state.auth);
  const { orders } = useSelector((state) => state.orders);

  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'wishlist', 'address'

  // Profile Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editGender, setEditGender] = useState('Male');

  // Address Modal State
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newZipCode, setNewZipCode] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
    } else {
      dispatch(loadUserProfile());
      dispatch(fetchUserOrders());
    }
  }, [token, dispatch, navigate]);

  // Sync edit states when user changes
  useEffect(() => {
    if (user) {
      setEditName(user.name || '');
      setEditPhone(user.mobile || '');
      if (user.dob) {
        setEditDob(new Date(user.dob).toISOString().split('T')[0]);
      }
      setEditGender(user.gender || 'Male');
    }
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!editName || !editPhone) {
      toast.error('Name and phone are required');
      return;
    }
    const res = await dispatch(updateUserProfile({
      name: editName,
      mobile: editPhone,
      dob: editDob,
      gender: editGender
    }));

    if (updateUserProfile.fulfilled.match(res)) {
      toast.success('Profile details updated successfully');
      setShowEditModal(false);
    } else {
      toast.error(res.payload || 'Failed to update profile');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newStreet || !newCity || !newState || !newZipCode) {
      toast.error('All address fields are required');
      return;
    }

    const currentAddresses = user?.addresses ? [...user.addresses] : [];
    const newAddressObj = {
      street: newStreet,
      city: newCity,
      state: newState,
      zipCode: newZipCode,
      country: 'India',
      isDefault: currentAddresses.length === 0 // Default if it's the first address
    };

    const updated = [...currentAddresses, newAddressObj];
    const res = await dispatch(updateAddresses(updated));

    if (updateAddresses.fulfilled.match(res)) {
      toast.success('New address added successfully');
      setShowAddressModal(false);
      setNewStreet('');
      setNewCity('');
      setNewState('');
      setNewZipCode('');
    } else {
      toast.error(res.payload || 'Failed to add address');
    }
  };

  const handleDeleteAddress = async (indexToDelete) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;
    
    const updated = user.addresses.filter((_, idx) => idx !== indexToDelete);
    // If we deleted the default address and there are remaining addresses, make the first one default
    if (user.addresses[indexToDelete]?.isDefault && updated.length > 0) {
      updated[0] = { ...updated[0], isDefault: true };
    }

    const res = await dispatch(updateAddresses(updated));
    if (updateAddresses.fulfilled.match(res)) {
      toast.success('Address deleted successfully');
    } else {
      toast.error(res.payload || 'Failed to delete address');
    }
  };

  const handleRemoveWishlist = async (productId) => {
    const res = await dispatch(toggleWishlist(productId));
    if (toggleWishlist.fulfilled.match(res)) {
      toast.success('Item removed from wishlist');
    }
  };

  const handleAddToCart = async (product) => {
    const res = await dispatch(addToCart({
      productId: product._id,
      quantity: 1,
      color: product.colors?.[0] || '',
      size: product.sizes?.[0] || ''
    }));

    if (addToCart.fulfilled.match(res)) {
      toast.success(`${product.title} added to cart!`);
    } else {
      toast.error(res.payload || 'Failed to add item to cart');
    }
  };

  if (!user) return <div style={{ padding: '48px', textAlign: 'center' }}>Loading profile...</div>;

  return (
    <div className={styles.profileLayout}>
      {/* Sidebar Dashboard Navigation */}
      <aside className={styles.sidebar}>
        <div className={styles.avatarBox}>
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDEEipooMeqio2Nkal8CssHmSo9avVIXZ3AtdXh7hu6kB5aNUA4hTuF1a53bzN6Qzr4Qw0mXEUpx5P9OY-WBxpFBe98EwDzMV69CargIs8blyspVWoMCwL8eGayT8Nkl4sY3vOrbQah7uV97c8mtoPVdFtxUAW0iJMTLoTGqbujqEJ0ri2vOjyM85-GHp-_X7sQyNi0je16ck420_CIsA8p9rOg8tgXa8_61x5jSHiDQKREMRckiE6qdl8ER1yR8_u0JhYZKF1zDaNi" 
            alt="Profile Avatar" 
            className={styles.avatar}
          />
          <div className={styles.avatarInfo}>
            <span className={styles.avatarName}>{user.name}</span>
            <span className={styles.avatarEmail}>{user.email}</span>
          </div>
        </div>
        <nav className={styles.navMenu}>
          <button 
            onClick={() => setActiveTab('profile')} 
            className={activeTab === 'profile' ? styles.activeNavItem : styles.navItem}
          >
            <span className="material-symbols-outlined">person</span>
            Profile Details
          </button>
          <button 
            onClick={() => navigate('/order-history')} 
            className={styles.navItem}
          >
            <span className="material-symbols-outlined">shopping_bag</span>
            Orders History
          </button>
          <button 
            onClick={() => setActiveTab('wishlist')} 
            className={activeTab === 'wishlist' ? styles.activeNavItem : styles.navItem}
          >
            <span className="material-symbols-outlined">favorite</span>
            My Wishlist
          </button>
          <button 
            onClick={() => setActiveTab('address')} 
            className={activeTab === 'address' ? styles.activeNavItem : styles.navItem}
          >
            <span className="material-symbols-outlined">home_pin</span>
            Saved Addresses
          </button>
        </nav>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          <span className="material-symbols-outlined">logout</span>
          Logout
        </button>
      </aside>

      {/* Main Content Canvas */}
      <main className={styles.mainContent}>
        {activeTab === 'profile' && (
          <>
            <div className={styles.headerSection}>
              <h1 className={styles.title}>Profile Details</h1>
              <button 
                onClick={() => setShowEditModal(true)} 
                className={styles.editBtn}
              >
                <span className="material-symbols-outlined">edit</span>
                Edit Profile
              </button>
            </div>

            <div className={styles.bentoGrid}>
              {/* Main Info Box */}
              <div className={styles.infoCard}>
                <div className={styles.avatarUploadWrapper}>
                  <img 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuC1qIE7t6NO98zGwGsiWiQrx9Xid5REMN2fcBRxSj4OPJgsjE8-RPC1SjUeJIcA5CslMddYJVSzCPopFfI6n5W1pUzGNtTFvIH0avABQf8Fx98_RVOyBEAHvYr0MsepbPYS0u7ek_W6Rehr6YOMA4G66MaCn-MVzn51m-Nf_6Fl-ThfI6m86VPy88UeJ-aFKw99RDkGuzBF9ohOsSJqFaGDWZg8q8DJthNxT1vk_i3QkmK_BhK-qcbqbVP3-Xer1faRL0qI6Ga1IL9X" 
                    alt="Main Profile" 
                    className={styles.largeAvatar}
                  />
                </div>
                <div className={styles.detailsCol}>
                  <h2 className={styles.userNameTitle}>{user.name}</h2>
                  <p className={styles.userJoinDate}>Member since Jan 2023</p>
                  
                  <div className={styles.gridFields}>
                    <div className={styles.fieldItem}>
                      <span className={styles.fieldLabel}>Email Address</span>
                      <span className={styles.fieldValue}>{user.email}</span>
                    </div>
                    <div className={styles.fieldItem}>
                      <span className={styles.fieldLabel}>Phone Number</span>
                      <span className={styles.fieldValue}>{user.mobile || 'Not provided'}</span>
                    </div>
                    <div className={styles.fieldItem}>
                      <span className={styles.fieldLabel}>Date of Birth</span>
                      <span className={styles.fieldValue}>
                        {user.dob ? new Date(user.dob).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Not provided'}
                      </span>
                    </div>
                    <div className={styles.fieldItem}>
                      <span className={styles.fieldLabel}>Gender</span>
                      <span className={styles.fieldValue}>{user.gender || 'Not specified'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Card */}
              <div className={styles.statsCard}>
                <div>
                  <h3 className={styles.statsTitle}>Account Status</h3>
                  <div className={styles.verificationBadge}>
                    <span className={`material-symbols-outlined ${styles.badgeIcon}`}>
                      verified
                    </span>
                    <span className={styles.badgeText}>Verified Buyer</span>
                  </div>
                  <p className={styles.badgeDesc}>
                    Your identity has been verified, unlocking premium marketplace features.
                  </p>
                </div>
                <div className={styles.totalOrdersRow}>
                  <span className={styles.totalOrdersLabel}>Total Orders</span>
                  <span className={styles.totalOrdersValue}>{orders?.length || 0}</span>
                </div>
              </div>
            </div>

            {/* Default Address Preview */}
            <div className={styles.cardSection}>
              <div className={styles.sectionHeader}>
                <h3 className={styles.sectionTitle}>Default Address</h3>
                <span onClick={() => setActiveTab('address')} className={styles.manageLink}>
                  Manage Addresses
                </span>
              </div>
              {user.addresses?.find((a) => a.isDefault) ? (
                (() => {
                  const defAddr = user.addresses.find((a) => a.isDefault);
                  return (
                    <div className={styles.addressBox}>
                      <span className={`material-symbols-outlined ${styles.addressIcon}`}>
                        home_pin
                      </span>
                      <div className={styles.addressDetails}>
                        <p className={styles.addressName}>Home (Default)</p>
                        <p className={styles.addressText}>
                          {defAddr.street}<br />
                          {defAddr.city}, {defAddr.state} - {defAddr.zipCode}<br />
                          {defAddr.country}
                        </p>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <p className={styles.emptyState}>No default address set.</p>
              )}
            </div>
          </>
        )}

        {activeTab === 'wishlist' && (
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>My Wishlist</h2>
            </div>

            {user.wishlist && user.wishlist.length > 0 ? (
              <div className={styles.wishlistGrid}>
                {user.wishlist.map((item) => (
                  <div key={item._id || item} className={styles.wishlistItem}>
                    <div 
                      className={styles.wishlistThumb}
                      style={{ backgroundImage: `url(${item.images?.[0] || 'https://via.placeholder.com/200'})` }}
                    ></div>
                    <div className={styles.wishlistContent}>
                      <span className={styles.wishlistBrand}>{item.brand || 'Brand'}</span>
                      <h4 className={styles.wishlistTitle}>{item.title}</h4>
                      
                      <div className={styles.wishlistPriceRow}>
                        <span className={styles.wishlistPrice}>
                          ${(item.price * (1 - (item.discount || 0) / 100)).toFixed(2)}
                        </span>
                        {item.discount > 0 && (
                          <span className={styles.wishlistOriginalPrice}>
                            ${item.price.toFixed(2)}
                          </span>
                        )}
                      </div>

                      <div className={styles.wishlistActions}>
                        <button 
                          onClick={() => handleAddToCart(item)} 
                          className={styles.addToCartBtn}
                          disabled={item.stock === 0}
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                            shopping_cart
                          </span>
                          {item.stock === 0 ? 'Out of Stock' : 'Add'}
                        </button>
                        <button 
                          onClick={() => handleRemoveWishlist(item._id)} 
                          className={styles.removeWishlistBtn}
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#c5c6cc', marginBottom: '8px' }}>
                  heart_broken
                </span>
                <p>Your wishlist is empty.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'address' && (
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Saved Addresses</h2>
              <button 
                onClick={() => setShowAddressModal(true)} 
                className={styles.editBtn}
              >
                <span className="material-symbols-outlined">add</span>
                Add Address
              </button>
            </div>

            {user.addresses && user.addresses.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {user.addresses.map((addr, idx) => (
                  <div key={idx} className={styles.addressBox}>
                    <span className={`material-symbols-outlined ${styles.addressIcon}`}>
                      home_pin
                    </span>
                    <div className={styles.addressDetails}>
                      <p className={styles.addressName}>
                        Address {idx + 1} {addr.isDefault && <strong style={{ color: '#fb641b', fontSize: '12px', marginLeft: '8px' }}>(Default)</strong>}
                      </p>
                      <p className={styles.addressText}>
                        {addr.street}<br />
                        {addr.city}, {addr.state} - {addr.zipCode}<br />
                        {addr.country}
                      </p>
                    </div>
                    <button 
                      onClick={() => handleDeleteAddress(idx)} 
                      className={styles.deleteAddressBtn}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                        delete
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#c5c6cc', marginBottom: '8px' }}>
                  location_off
                </span>
                <p>No saved addresses found. Add a new address to speed up checkout.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className={styles.modalOverlay}>
          <form onSubmit={handleProfileUpdate} className={styles.modalContent}>
            <h3 className={styles.modalTitle}>Edit Profile Info</h3>
            
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Full Name</label>
              <input 
                type="text" 
                value={editName} 
                onChange={(e) => setEditName(e.target.value)} 
                className={styles.input} 
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Phone Number</label>
              <input 
                type="tel" 
                value={editPhone} 
                onChange={(e) => setEditPhone(e.target.value)} 
                className={styles.input} 
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Date of Birth</label>
              <input 
                type="date" 
                value={editDob} 
                onChange={(e) => setEditDob(e.target.value)} 
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Gender</label>
              <select 
                value={editGender} 
                onChange={(e) => setEditGender(e.target.value)} 
                className={styles.input}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className={styles.modalActions}>
              <button 
                type="button" 
                onClick={() => setShowEditModal(false)} 
                className={styles.cancelBtn}
              >
                Cancel
              </button>
              <button type="submit" className={styles.saveBtn}>Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className={styles.modalOverlay}>
          <form onSubmit={handleAddAddress} className={styles.modalContent}>
            <h3 className={styles.modalTitle}>Add Shipping Address</h3>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Street Address</label>
              <input 
                type="text" 
                value={newStreet} 
                onChange={(e) => setNewStreet(e.target.value)} 
                className={styles.input} 
                placeholder="123 Main St, Apt 4B"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>City</label>
              <input 
                type="text" 
                value={newCity} 
                onChange={(e) => setNewCity(e.target.value)} 
                className={styles.input} 
                placeholder="New Delhi"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>State</label>
              <input 
                type="text" 
                value={newState} 
                onChange={(e) => setNewState(e.target.value)} 
                className={styles.input} 
                placeholder="Delhi"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Zip/Pincode</label>
              <input 
                type="text" 
                value={newZipCode} 
                onChange={(e) => setNewZipCode(e.target.value)} 
                className={styles.input} 
                placeholder="110001"
                required
              />
            </div>

            <div className={styles.modalActions}>
              <button 
                type="button" 
                onClick={() => setShowAddressModal(false)} 
                className={styles.cancelBtn}
              >
                Cancel
              </button>
              <button type="submit" className={styles.saveBtn}>Add Address</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Profile;
