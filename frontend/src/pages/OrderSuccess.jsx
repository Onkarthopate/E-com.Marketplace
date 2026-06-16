import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styles from './OrderSuccess.module.scss';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;

  // Generate dynamic delivery dates (3 to 5 days from today)
  const getDeliveryRange = () => {
    const today = new Date();
    const minDelivery = new Date(today);
    minDelivery.setDate(today.getDate() + 3);
    const maxDelivery = new Date(today);
    maxDelivery.setDate(today.getDate() + 5);

    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    const minStr = minDelivery.toLocaleDateString('en-US', options);
    const maxStr = maxDelivery.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return `${minStr} - ${maxStr}`;
  };

  const orderNumber = order ? (order.razorpayOrderId || order.paymentId || `#MP-${order._id?.substring(18).toUpperCase()}`) : '#MP-8472-B';
  const totalAmount = order ? order.amount : 249.99;

  return (
    <div className={styles.bgPattern}>
      <main className={styles.successContainer}>
        {/* Top Section */}
        <div className={styles.topSection}>
          <div className={styles.topBorder}></div>
          <div className={styles.iconCircle}>
            <span className={`material-symbols-outlined ${styles.successIcon}`}>
              check_circle
            </span>
          </div>
          <h1 className={styles.heading}>Payment Successful</h1>
          <p className={styles.description}>
            Your order has been confirmed and is now being processed. A receipt has been sent to your email.
          </p>
        </div>

        {/* Middle Section: Summary */}
        <div className={styles.middleSection}>
          <h2 className={styles.summaryTitle}>
            <span className={`material-symbols-outlined ${styles.summaryIcon}`}>
              receipt_long
            </span>
            Order Summary
          </h2>

          <div className={styles.bentoGrid}>
            {/* Detail Box 1: Order ID */}
            <div className={styles.detailBox}>
              <span className={styles.boxLabel}>Order Number</span>
              <span className={styles.boxValue}>{orderNumber}</span>
            </div>

            {/* Detail Box 2: Amount */}
            <div className={styles.detailBox}>
              <span className={styles.boxLabel}>Total Amount</span>
              <span className={styles.boxValue}>${Number(totalAmount).toFixed(2)}</span>
            </div>

            {/* Detail Box 3: Delivery */}
            <div className={styles.detailBoxFull}>
              <div className={styles.shippingIconBox}>
                <span className={`material-symbols-outlined ${styles.shippingIcon}`}>
                  local_shipping
                </span>
              </div>
              <div className={styles.shippingText}>
                <span className={styles.shippingLabel}>Estimated Delivery</span>
                <span className={styles.shippingValue}>{getDeliveryRange()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: CTAs */}
        <div className={styles.bottomSection}>
          <button 
            onClick={() => navigate('/order-history')} 
            className={styles.primaryBtn}
          >
            <span className="material-symbols-outlined">location_on</span>
            Track Order
          </button>
          <button 
            onClick={() => navigate('/products')} 
            className={styles.secondaryBtn}
          >
            Continue Shopping
          </button>
        </div>
      </main>
    </div>
  );
};

export default OrderSuccess;
