import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserOrders } from '../store/slices/orderSlice';
import styles from './OrderHistory.module.scss';

const OrderHistory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { token } = useSelector((state) => state.auth);
  const { orders, loading } = useSelector((state) => state.orders);

  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
    } else {
      dispatch(fetchUserOrders());
    }
  }, [token, dispatch, navigate]);

  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return styles.statusDelivered;
      case 'shipped':
        return styles.statusShipped;
      case 'processing':
      case 'packed':
        return styles.statusPacked;
      case 'pending':
      case 'ordered':
        return styles.statusPending;
      case 'cancelled':
        return styles.statusCancelled;
      default:
        return styles.statusPending;
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'check_circle';
      case 'shipped':
        return 'local_shipping';
      case 'processing':
      case 'packed':
        return 'inventory';
      case 'pending':
      case 'ordered':
        return 'pending';
      case 'cancelled':
        return 'cancel';
      default:
        return 'pending';
    }
  };

  // Filter orders by search term (matching product title or order ID)
  const filteredOrders = orders.filter((order) => {
    const matchesId = order.razorpayOrderId?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                      order._id?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProduct = order.products?.some((p) => p.title?.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesId || matchesProduct;
  });

  return (
    <div className={styles.historyLayout}>
      {/* Breadcrumbs */}
      <nav className={styles.breadcrumbs}>
        <span onClick={() => navigate('/')} className={styles.breadcrumbLink}>
          Home
        </span>
        <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
          chevron_right
        </span>
        <span onClick={() => navigate('/profile')} className={styles.breadcrumbLink}>
          Profile
        </span>
        <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
          chevron_right
        </span>
        <span className={styles.breadcrumbActive}>Order History</span>
      </nav>

      {/* Header Row */}
      <div className={styles.headerRow}>
        <h1 className={styles.title}>Order History</h1>
        <div className={styles.searchBar}>
          <span className={`material-symbols-outlined ${styles.searchIcon}`}>
            search
          </span>
          <input
            type="text"
            placeholder="Search by order ID or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '48px', textAlign: 'center' }}>Loading orders...</div>
      ) : filteredOrders.length > 0 ? (
        <div className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Product</th>
                  <th className={styles.th}>Order ID</th>
                  <th className={styles.th}>Date</th>
                  <th className={styles.th}>Amount</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.th} style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => 
                  order.products?.map((item, idx) => (
                    <tr key={`${order._id}-${idx}`} className={styles.tr}>
                      {/* Product Detail */}
                      <td className={styles.td}>
                        <div className={styles.productCell}>
                          <div 
                            className={styles.productThumb}
                            style={{ backgroundImage: `url(${item.image || 'https://via.placeholder.com/48'})` }}
                          ></div>
                          <div className={styles.productInfo}>
                            <p className={styles.productTitle}>{item.title}</p>
                            <p className={styles.productMeta}>
                              {item.color ? `${item.color} • ` : ''}
                              {item.size ? `Size ${item.size} • ` : ''}
                              Qty: {item.quantity}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Order ID */}
                      <td className={styles.td}>
                        <span className={styles.orderIdText}>
                          {order.razorpayOrderId || `#ORD-${order._id?.substring(18).toUpperCase()}`}
                        </span>
                      </td>

                      {/* Date */}
                      <td className={styles.td}>
                        <span className={styles.dateText}>
                          {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          <span className={styles.timeText}>
                            {new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </span>
                      </td>

                      {/* Amount */}
                      <td className={styles.td}>
                        <span className={styles.amountText}>
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className={styles.td}>
                        <span className={getStatusClass(order.orderStatus || 'Pending')}>
                          <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                            {getStatusIcon(order.orderStatus || 'Pending')}
                          </span>
                          {order.orderStatus || 'Pending'}
                        </span>
                      </td>

                      {/* Action */}
                      <td className={styles.td} style={{ textAlign: 'right' }}>
                        <button className={styles.moreBtn}>
                          <span className="material-symbols-outlined">more_vert</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.emptyState}>
            <span className={`material-symbols-outlined ${styles.emptyIcon}`}>
              shopping_bag
            </span>
            <p className={styles.emptyText}>No orders found.</p>
            <button onClick={() => navigate('/products')} className={styles.shopBtn}>
              Start Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
