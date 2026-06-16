import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart } from '../store/slices/cartSlice';
import { createRazorpayOrder, verifyPayment, clearOrderStatus } from '../store/slices/orderSlice';
import { updateAddresses } from '../store/slices/authSlice';
import { toast } from 'react-toastify';
import styles from './Checkout.module.scss';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cart } = useSelector((state) => state.cart);
  const { token, user } = useSelector((state) => state.auth);
  const { loading, currentOrder, success, error } = useSelector((state) => state.orders);

  // Address Form States
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.mobile || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');

  // Payment UI selector
  const [activePaymentMethod, setActivePaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');

  // Simulated Payment Modal Overlay State
  const [showSimulatedModal, setShowSimulatedModal] = useState(false);
  const [activeRazorpayOrderData, setActiveRazorpayOrderData] = useState(null);

  // Load cart on mount
  useEffect(() => {
    if (token) {
      dispatch(fetchCart());
      // Populate first saved address if available
      if (user?.addresses?.length > 0) {
        const addr = user.addresses[0];
        setStreet(addr.street || '');
        setCity(addr.city || '');
        setState(addr.state || '');
        setZipCode(addr.zipCode || '');
      }
    } else {
      navigate('/login');
    }
  }, [token, dispatch, navigate, user]);

  // Handle order placement success redirect
  useEffect(() => {
    if (success && currentOrder) {
      dispatch(clearOrderStatus());
      navigate('/order-success', { state: { order: currentOrder } });
    }
  }, [success, currentOrder, navigate, dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearOrderStatus());
    }
  }, [error, dispatch]);

  const getSubtotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((total, item) => {
      const price = item.productId.price || 0;
      const discount = item.productId.discount || 0;
      const activePrice = price * (1 - discount / 100);
      return total + activePrice * item.quantity;
    }, 0);
  };

  const subtotal = getSubtotal();
  const discount = subtotal > 200 ? 20.0 : 0.0;
  const totalAmount = Math.max(0, subtotal - discount);

  // Load Razorpay Script Dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayNow = async (e) => {
    e.preventDefault();

    if (!fullName || !phone || !street || !city || !state || !zipCode) {
      toast.error('Please fill in all shipping details');
      return;
    }

    if (cart.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    // Save address list to user profile on successful checkout trigger
    const addressData = {
      street,
      city,
      state,
      zipCode,
      country: 'India',
      isDefault: true,
    };
    dispatch(updateAddresses([addressData]));

    // Step 1: Create Order on Backend
    const res = await dispatch(createRazorpayOrder(totalAmount));
    if (createRazorpayOrder.fulfilled.match(res)) {
      const orderData = res.payload;
      
      const deliveryAddress = { street, city, state, zipCode, country: 'India' };
      const products = cart.items.map((it) => ({
        productId: it.productId._id,
        title: it.productId.title,
        quantity: it.quantity,
        price: it.productId.price * (1 - it.productId.discount / 100),
        color: it.color || '',
        size: it.size || '',
        image: it.productId.images?.[0] || '',
      }));

      const orderDetails = { products, amount: totalAmount, deliveryAddress };

      // Step 2: Open Razorpay script or simulated payment modal
      if (orderData.isMock) {
        // Mock order created, show simulation modal
        setActiveRazorpayOrderData({ orderData, orderDetails });
        setShowSimulatedModal(true);
      } else {
        const isLoaded = await loadRazorpayScript();
        if (!isLoaded) {
          toast.warning('Failed to load Razorpay SDK. Falling back to simulated payment.');
          setActiveRazorpayOrderData({ orderData, orderDetails });
          setShowSimulatedModal(true);
          return;
        }

        // Standard Razorpay Options
        const options = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'MarketPlace Payments',
          description: 'Secure Checkout Payment',
          order_id: orderData.orderId,
          handler: async (response) => {
            dispatch(
              verifyPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderDetails,
                isMock: false,
              })
            );
          },
          prefill: {
            name: fullName,
            contact: phone,
            email: user?.email || '',
          },
          theme: {
            color: '#3399cc',
          },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
      }
    }
  };

  const handleSimulatedSuccess = () => {
    setShowSimulatedModal(false);
    const { orderData, orderDetails } = activeRazorpayOrderData;
    dispatch(
      verifyPayment({
        razorpay_order_id: orderData.orderId,
        razorpay_payment_id: `pay_simulated_${Math.random().toString(36).substring(2, 9)}`,
        orderDetails,
        isMock: true,
      })
    );
  };

  const handleSimulatedFailure = () => {
    setShowSimulatedModal(false);
    toast.error('Payment simulation failed or was cancelled.');
  };

  if (!cart) return null;

  return (
    <div className={styles.checkoutLayout}>
      {/* Left Column: Forms */}
      <div className={styles.leftCol}>
        <nav className={styles.breadcrumbs}>
          <span onClick={() => navigate('/cart')} className={styles.breadcrumbLink}>
            Cart
          </span>
          <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
            chevron_right
          </span>
          <span className={styles.breadcrumbActive}>Checkout</span>
        </nav>

        {/* Shipping Address Section */}
        <section className={styles.sectionBox}>
          <h2 className={styles.sectionTitle}>
            <span className="material-symbols-outlined" style={{ color: '#fb641b' }}>
              local_shipping
            </span>
            Shipping Address
          </h2>
          <div className={styles.formGrid}>
            <div className={styles.colSpan2}>
              <label className={styles.label}>Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={styles.input}
                placeholder="John Doe"
                required
              />
            </div>
            <div className={styles.colSpan2}>
              <label className={styles.label}>Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
                placeholder="9876543210"
                required
              />
            </div>
            <div className={styles.colSpan2}>
              <label className={styles.label}>Address Line</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className={styles.input}
                placeholder="123 Main St, Apt 4B"
                required
              />
            </div>
            <div>
              <label className={styles.label}>City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={styles.input}
                placeholder="New Delhi"
                required
              />
            </div>
            <div>
              <label className={styles.label}>State</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className={styles.input}
                placeholder="Delhi"
                required
              />
            </div>
            <div className={styles.colSpan2}>
              <label className={styles.label}>Pincode / Zip</label>
              <input
                type="text"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                className={styles.input}
                placeholder="110001"
                required
              />
            </div>
          </div>
        </section>

        {/* Payments Selector Box */}
        <section className={styles.paymentBox}>
          <div className={styles.paymentHeader}>
            <div className={styles.paymentHeaderInfo}>
              <span className={styles.paymentHeaderTitle}>MarketPlace Payments</span>
              <span className={styles.paymentHeaderTx}>Secure Payments Gateway</span>
            </div>
            <div className={styles.paymentHeaderAmt}>${totalAmount.toFixed(2)}</div>
          </div>

          <div className={styles.paymentBody}>
            {/* Sidebar methods */}
            <div className={styles.paymentSidebar}>
              <button
                onClick={() => setActivePaymentMethod('UPI')}
                className={`${styles.methodBtn} ${
                  activePaymentMethod === 'UPI' ? styles.activeMethod : ''
                }`}
              >
                <span className="material-symbols-outlined">qr_code_scanner</span>
                UPI / QR
              </button>
              <button
                onClick={() => setActivePaymentMethod('Card')}
                className={`${styles.methodBtn} ${
                  activePaymentMethod === 'Card' ? styles.activeMethod : ''
                }`}
              >
                <span className="material-symbols-outlined">credit_card</span>
                Card Payment
              </button>
              <button
                onClick={() => setActivePaymentMethod('NetBanking')}
                className={`${styles.methodBtn} ${
                  activePaymentMethod === 'NetBanking' ? styles.activeMethod : ''
                }`}
              >
                <span className="material-symbols-outlined">account_balance</span>
                Net Banking
              </button>
              <button
                onClick={() => setActivePaymentMethod('Wallet')}
                className={`${styles.methodBtn} ${
                  activePaymentMethod === 'Wallet' ? styles.activeMethod : ''
                }`}
              >
                <span className="material-symbols-outlined">account_balance_wallet</span>
                Wallet
              </button>
            </div>

            {/* Payment Method details */}
            <div className={styles.paymentContent}>
              {activePaymentMethod === 'UPI' && (
                <div className={styles.upiDetails}>
                  <span style={{ fontWeight: '600' }}>Scan QR to Pay</span>
                  <div className={styles.qrBox}>
                    <span className="material-symbols-outlined" style={{ fontSize: '64px', color: '#75777c' }}>
                      qr_code_2
                    </span>
                  </div>
                  <div className={styles.orDivider}>
                    <hr className={styles.orLine} />
                    <span>OR</span>
                    <hr className={styles.orLine} />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter UPI ID (e.g. user@upi)"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className={styles.input}
                  />
                </div>
              )}

              {activePaymentMethod === 'Card' && (
                <div style={{ width: '100%', maxWidth: '300px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <label className={styles.label}>Card Number</label>
                    <input type="text" className={styles.input} placeholder="1234 5678 9101 1121" />
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <label className={styles.label}>Expiry</label>
                      <input type="text" className={styles.input} placeholder="MM/YY" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label className={styles.label}>CVV</label>
                      <input type="password" className={styles.input} placeholder="•••" />
                    </div>
                  </div>
                </div>
              )}

              {activePaymentMethod !== 'UPI' && activePaymentMethod !== 'Card' && (
                <div style={{ color: '#75777c', textAlign: 'center' }}>
                  Please click the main "Pay Now" button to load secure gateway options.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Order Summary */}
      <div className={styles.rightCol}>
        <section className={styles.summaryBox}>
          <h2 className={styles.summaryTitle}>Order Summary</h2>

          {/* Items List */}
          <div className={styles.summaryItems}>
            {cart.items?.map((item, index) => (
              <div key={index} className={styles.summaryItem}>
                <div
                  className={styles.itemThumb}
                  style={{
                    backgroundImage: `url(${item.productId?.images?.[0] || 'https://via.placeholder.com/64'})`,
                  }}
                ></div>
                <div className={styles.itemText}>
                  <span className={styles.itemTitle}>{item.productId?.title}</span>
                  <span className={styles.itemMeta}>
                    {item.color ? `${item.color}, ` : ''}
                    {item.size ? `${item.size}, ` : ''}Qty: {item.quantity}
                  </span>
                </div>
                <span className={styles.itemPrice}>
                  ${((item.productId?.price * (1 - item.productId?.discount / 100)) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <hr className={styles.divider} style={{ marginBottom: '16px' }} />

          {/* Calculations */}
          <div className={styles.summaryRows}>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping</span>
              <span className={styles.greenText}>Free</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Discount</span>
              <span className={styles.greenText}>-${discount.toFixed(2)}</span>
            </div>

            <div className={`${styles.summaryRow} ${styles.total}`}>
              <span>Total</span>
              <span className={styles.totalVal}>${totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handlePayNow}
            disabled={loading}
            className={styles.payBtn}
          >
            <span className="material-symbols-outlined">lock</span>
            {loading ? 'Processing...' : 'Pay Now'}
          </button>
          <p className={styles.secureLabel}>
            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
              shield
            </span>
            Guaranteed safe & secure checkout
          </p>
        </section>
      </div>

      {/* Razorpay Mock Payment Simulator Modal */}
      {showSimulatedModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalLogo}>RAZORPAY SIMULATOR</div>
            <h3 className={styles.modalTitle}>Select Transaction Result</h3>
            <p className={styles.modalDesc}>
              This is a sandbox simulation modal displaying because placeholder keys are configured. Select an outcome to proceed.
            </p>
            <div className={styles.modalBtnRow}>
              <button onClick={handleSimulatedSuccess} className={styles.successBtn}>
                Simulate Success
              </button>
              <button onClick={handleSimulatedFailure} className={styles.failBtn}>
                Simulate Failure
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
