import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, deleteProduct } from '../store/slices/productSlice';
import { fetchAllOrders, updateOrderStatus } from '../store/slices/orderSlice';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Select, MenuItem, Chip, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { toast } from 'react-toastify';
import styles from './AdminDashboard.module.scss';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, token } = useSelector((state) => state.auth);
  const { products } = useSelector((state) => state.products);
  const { orders } = useSelector((state) => state.orders);

  const [activeTab, setActiveTab] = useState('products'); // 'products', 'orders'
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  // Check admin role authorization
  useEffect(() => {
    if (!token) {
      navigate('/login');
    } else if (user && user.role !== 'admin') {
      toast.error('Access denied. Admin role required.');
      navigate('/');
    } else {
      dispatch(fetchProducts());
      dispatch(fetchAllOrders());
    }
  }, [token, user, dispatch, navigate]);

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      const res = await dispatch(deleteProduct(id));
      if (deleteProduct.fulfilled.match(res)) {
        toast.success('Product deleted successfully');
      } else {
        toast.error(res.payload || 'Failed to delete product');
      }
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const res = await dispatch(updateOrderStatus({ id: orderId, status: newStatus }));
    if (updateOrderStatus.fulfilled.match(res)) {
      toast.success('Order status updated successfully');
    } else {
      toast.error(res.payload || 'Failed to update order status');
    }
  };

  // Calculate stats overview
  const totalProducts = products?.length || 0;
  const totalOrders = orders?.length || 0;
  
  // Calculate total revenue from successful/delivered orders
  const totalRevenue = orders
    ? orders.reduce((sum, order) => sum + (order.orderStatus !== 'Cancelled' ? order.amount : 0), 0)
    : 0;

  // MUI DataGrid Product Columns
  const productColumns = [
    {
      field: 'image',
      headerName: 'Product',
      width: 150,
      renderCell: (params) => (
        <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <div 
            className={styles.gridThumb}
            style={{ backgroundImage: `url(${params.row.images?.[0] || 'https://via.placeholder.com/36'})` }}
          ></div>
          <span style={{ fontWeight: '500' }}>{params.row.title}</span>
        </div>
      ),
    },
    { field: 'brand', headerName: 'Brand', width: 120 },
    { field: 'category', headerName: 'Category', width: 130 },
    {
      field: 'price',
      headerName: 'Price',
      width: 100,
      valueGetter: (value, row) => `$${row.price?.toFixed(2)}`,
    },
    {
      field: 'discount',
      headerName: 'Discount',
      width: 100,
      valueGetter: (value, row) => `${row.discount || 0}%`,
    },
    {
      field: 'stock',
      headerName: 'Stock Status',
      width: 130,
      renderCell: (params) => {
        const inStock = params.value > 0;
        return (
          <Chip 
            label={inStock ? `In Stock (${params.value})` : 'Out of Stock'} 
            color={inStock ? 'success' : 'error'} 
            size="small"
            variant="outlined"
          />
        );
      },
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <div className={styles.actionCell} style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <button 
            onClick={() => navigate('/admin/add-product', { state: { product: params.row } })} 
            className={styles.actionIconBtn}
            title="Edit Product"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>edit</span>
          </button>
          <button 
            onClick={() => handleDeleteProduct(params.row._id)} 
            className={styles.deleteIconBtn}
            title="Delete Product"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span>
          </button>
        </div>
      ),
    },
  ];

  // MUI DataGrid Order Columns
  const orderColumns = [
    {
      field: '_id',
      headerName: 'Order ID',
      width: 200,
      renderCell: (params) => (
        <span 
          style={{ fontWeight: '600', color: '#002b68', cursor: 'pointer' }}
          onClick={() => {
            setSelectedOrder(params.row);
            setShowOrderModal(true);
          }}
        >
          {params.row.razorpayOrderId || `#ORD-${params.row._id?.substring(18).toUpperCase()}`}
        </span>
      ),
    },
    {
      field: 'customer',
      headerName: 'Customer',
      width: 160,
      valueGetter: (value, row) => row.deliveryAddress?.fullName || row.userId?.name || 'Guest User',
    },
    {
      field: 'createdAt',
      headerName: 'Date',
      width: 160,
      valueGetter: (value, row) => new Date(row.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    },
    {
      field: 'amount',
      headerName: 'Amount',
      width: 110,
      valueGetter: (value, row) => `$${row.amount?.toFixed(2)}`,
    },
    {
      field: 'orderStatus',
      headerName: 'Status',
      width: 180,
      renderCell: (params) => (
        <Select
          value={params.value || 'Pending'}
          onChange={(e) => handleStatusChange(params.row._id, e.target.value)}
          size="small"
          className={styles.statusDropdown}
          fullWidth
        >
          <MenuItem value="Pending">Pending</MenuItem>
          <MenuItem value="Processing">Processing</MenuItem>
          <MenuItem value="Shipped">Shipped</MenuItem>
          <MenuItem value="Delivered">Delivered</MenuItem>
          <MenuItem value="Cancelled">Cancelled</MenuItem>
        </Select>
      ),
    },
  ];

  return (
    <div className={styles.adminLayout}>
      {/* Sidebar Dashboard Navigation */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.avatarCircle}>AP</div>
          <div>
            <h2 className={styles.adminTitle}>Admin Panel</h2>
            <p className={styles.adminSubtitle}>Marketplace Manager</p>
          </div>
        </div>
        <nav className={styles.navMenu}>
          <button 
            onClick={() => setActiveTab('products')} 
            className={activeTab === 'products' ? styles.activeNavItem : styles.navItem}
          >
            <span className="material-symbols-outlined">inventory_2</span>
            Manage Products
          </button>
          <button 
            onClick={() => setActiveTab('orders')} 
            className={activeTab === 'orders' ? styles.activeNavItem : styles.navItem}
          >
            <span className="material-symbols-outlined">shopping_bag</span>
            Manage Orders
          </button>
        </nav>
      </aside>

      {/* Main Content Canvas */}
      <main className={styles.mainContent}>
        <div className={styles.headerRow}>
          <h1 className={styles.title}>
            {activeTab === 'products' ? 'Products Catalog' : 'Orders Management'}
          </h1>
          {activeTab === 'products' && (
            <button 
              onClick={() => navigate('/admin/add-product')} 
              className={styles.addBtn}
            >
              <span className="material-symbols-outlined">add</span>
              Add Product
            </button>
          )}
        </div>

        {/* Stats Grid Overview */}
        <div className={styles.statsGrid}>
          {/* Stat 1: Total Products */}
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.productsIcon}>
                <span className="material-symbols-outlined">inventory_2</span>
              </div>
              <span className={styles.trendFlat}>
                +2.1% <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>trending_flat</span>
              </span>
            </div>
            <div className={styles.statDetails}>
              <span className={styles.statLabel}>Total Products</span>
              <p className={styles.statValue}>{totalProducts}</p>
            </div>
          </div>

          {/* Stat 2: Total Orders */}
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.ordersIcon}>
                <span className="material-symbols-outlined">shopping_bag</span>
              </div>
              <span className={styles.trendUp}>
                +18.2% <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>trending_up</span>
              </span>
            </div>
            <div className={styles.statDetails}>
              <span className={styles.statLabel}>Total Orders</span>
              <p className={styles.statValue}>{totalOrders}</p>
            </div>
          </div>

          {/* Stat 3: Total Revenue */}
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.revIcon}>
                <span className="material-symbols-outlined">payments</span>
              </div>
              <span className={styles.trendUp}>
                +8.4% <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>trending_up</span>
              </span>
            </div>
            <div className={styles.statDetails}>
              <span className={styles.statLabel}>Revenue</span>
              <p className={styles.statValue}>${totalRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Data Grid Table Card */}
        <div className={styles.tableCard}>
          <div className={styles.tableHeader}>
            <h3 className={styles.tableTitle}>
              {activeTab === 'products' ? 'Catalog Inventory' : 'Purchase Orders List'}
            </h3>
          </div>
          <div style={{ height: 450, width: '100%', backgroundColor: '#ffffff' }}>
            <DataGrid
              rows={activeTab === 'products' ? products : orders}
              columns={activeTab === 'products' ? productColumns : orderColumns}
              getRowId={(row) => row._id}
              pageSize={5}
              rowsPerPageOptions={[5, 10, 20]}
              disableSelectionOnClick
              sx={{
                border: 'none',
                '& .MuiDataGrid-columnHeader': {
                  backgroundColor: '#f2f4f7',
                  color: '#44474c',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  fontSize: '11px',
                  letterSpacing: '0.05em',
                },
                '& .MuiDataGrid-row:hover': {
                  backgroundColor: '#f7f9fc',
                },
              }}
            />
          </div>
        </div>
      </main>

      {/* Order Details Dialog */}
      {selectedOrder && (
        <Dialog open={showOrderModal} onClose={() => setShowOrderModal(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: '700', color: '#0e1a28' }}>
            Order Details ({selectedOrder.razorpayOrderId || selectedOrder._id})
          </DialogTitle>
          <DialogContent dividers>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <strong style={{ display: 'block', marginBottom: '4px' }}>Customer Info:</strong>
                <span>Name: {selectedOrder.userId?.name || 'Guest User'}</span><br />
                <span>Email: {selectedOrder.userId?.email || 'N/A'}</span>
              </div>
              <div>
                <strong style={{ display: 'block', marginBottom: '4px' }}>Delivery Address:</strong>
                <span>{selectedOrder.deliveryAddress?.street}</span><br />
                <span>{selectedOrder.deliveryAddress?.city}, {selectedOrder.deliveryAddress?.state} - {selectedOrder.deliveryAddress?.zipCode}</span>
              </div>
              <div>
                <strong style={{ display: 'block', marginBottom: '8px' }}>Ordered Items:</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedOrder.products?.map((item, index) => (
                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{item.title} ({item.color} / {item.size}) x {item.quantity}</span>
                      <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                    </div>
                  ))}
                </div>
              </div>
              <hr />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Total Amount:</strong>
                <strong style={{ fontSize: '18px', color: '#fb641b' }}>${selectedOrder.amount?.toFixed(2)}</strong>
              </div>
            </div>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowOrderModal(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </div>
  );
};

export default AdminDashboard;
