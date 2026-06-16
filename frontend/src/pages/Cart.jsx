import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, addToCart, removeFromCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';
import styles from './Cart.module.scss';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cart, loading } = useSelector((state) => state.cart);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchCart());
    } else {
      navigate('/login');
    }
  }, [token, dispatch, navigate]);

  const handleQtyChange = (item, diff) => {
    const newQty = item.quantity + diff;
    if (newQty < 1) return;

    if (item.productId.stock < newQty) {
      toast.warning(`Only ${item.productId.stock} items available in stock`);
      return;
    }

    dispatch(
      addToCart({
        productId: item.productId._id,
        quantity: newQty,
        color: item.color,
        size: item.size,
      })
    );
  };

  const handleRemove = (item) => {
    dispatch(
      removeFromCart({
        productId: item.productId._id,
        color: item.color,
        size: item.size,
      })
    );
    toast.success('Item removed from cart');
  };

  // Calculations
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
  const discount = subtotal > 200 ? 20.0 : 0.0; // Simulated $20 off for orders over $200
  const deliveryFee = 0.0; // Free delivery
  const total = Math.max(0, subtotal - discount + deliveryFee);

  if (loading && !cart) {
    return <div style={{ textAlign: 'center', padding: '100px' }}>Loading your cart...</div>;
  }

  const items = cart?.items || [];

  return (
    <div className={styles.cartLayout}>
      {/* Left Column: Cart Items */}
      <div className={styles.leftCol}>
        <h1 className={styles.title}>Shopping Cart</h1>

        {items.length === 0 ? (
          <div className={styles.emptyCart}>
            <span className="material-symbols-outlined" style={{ fontSize: '64px', color: '#75777c' }}>
              remove_shopping_cart
            </span>
            <h3 style={{ margin: 0, color: '#191c1e' }}>Your cart is empty</h3>
            <p style={{ color: '#44474c', margin: 0 }}>Add products to your cart to see them here.</p>
            <Link
              to="/products"
              className={styles.checkoutBtn}
              style={{ width: '200px', textDecoration: 'none' }}
            >
              Shop Products
            </Link>
          </div>
        ) : (
          <>
            {items.map((item, index) => {
              const prod = item.productId;
              if (!prod) return null;
              
              const discountedPrice = prod.price * (1 - prod.discount / 100);
              return (
                <div key={index} className={styles.cartItem}>
                  {/* Item Image */}
                  <div className={styles.itemMedia}>
                    <img
                      src={prod.images?.[0] || 'https://via.placeholder.com/150'}
                      alt={prod.title}
                      className={styles.itemImg}
                    />
                  </div>

                  {/* Item Details */}
                  <div className={styles.itemInfo}>
                    <div>
                      <div className={styles.itemHeader}>
                        <h2 className={styles.itemTitle}>{prod.title}</h2>
                        <p className={styles.itemPrice}>
                          ${(discountedPrice * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      {item.color && <p className={styles.itemMeta}>Color: {item.color}</p>}
                      {item.size && <p className={styles.itemMeta}>Size: {item.size}</p>}
                      <p className={styles.stockStatus}>
                        {prod.stock > 0 ? 'In Stock' : 'Out of Stock'}
                      </p>
                    </div>

                    {/* Quantity Selector & Options */}
                    <div className={styles.itemActionsRow}>
                      <div className={styles.qtySelector}>
                        <button
                          onClick={() => handleQtyChange(item, -1)}
                          className={`${styles.qtyBtn} ${styles.minus}`}
                        >
                          -
                        </button>
                        <span className={styles.qtyValue}>{item.quantity}</span>
                        <button
                          onClick={() => handleQtyChange(item, 1)}
                          className={`${styles.qtyBtn} ${styles.plus}`}
                        >
                          +
                        </button>
                      </div>

                      <div className={styles.actionLinks}>
                        <button className={`${styles.actionLink} ${styles.save}`}>
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                            bookmark_add
                          </span>
                          Save for later
                        </button>
                        <button
                          onClick={() => handleRemove(item)}
                          className={`${styles.actionLink} ${styles.remove}`}
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                            delete
                          </span>
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className={styles.continueShopping}>
              <Link to="/products">Continue Shopping</Link>
            </div>
          </>
        )}
      </div>

      {/* Right Column: Order Summary */}
      {items.length > 0 && (
        <div className={styles.rightCol}>
          <div className={styles.summaryBox}>
            <h2 className={styles.summaryHeader}>Order Summary</h2>
            
            <div className={styles.summaryRows}>
              <div className={styles.summaryRow}>
                <span>Items ({items.reduce((acc, it) => acc + it.quantity, 0)}):</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Delivery Fee:</span>
                <span className={styles.greenText}>Free</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Discount:</span>
                <span className={styles.greenText}>-${discount.toFixed(2)}</span>
              </div>
              
              <div className={`${styles.summaryRow} ${styles.total}`}>
                <span>Order Total:</span>
                <span className={styles.totalVal}>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className={styles.checkoutBtn}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                lock
              </span>
              Checkout Securely
            </button>

            <p className={styles.secureLabel}>
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                verified_user
              </span>
              Secure transaction via SSL
            </p>

            {/* Promo Code */}
            <div className={styles.promoCodeBox}>
              <label htmlFor="promo" className={styles.promoLabel}>
                Gift Card or Promo Code
              </label>
              <div className={styles.promoInputs}>
                <input
                  id="promo"
                  type="text"
                  placeholder="Enter code"
                  className={styles.promoInput}
                />
                <button className={styles.promoBtn}>Apply</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
