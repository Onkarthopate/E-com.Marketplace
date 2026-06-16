import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { createProduct, updateProduct } from '../store/slices/productSlice';
import { toast } from 'react-toastify';
import styles from './AdminAddProduct.module.scss';

const AdminAddProduct = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Check if we are editing an existing product passed in state
  const editProduct = location.state?.product || null;
  const isEditMode = !!editProduct;

  const { user, token } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.products);

  // Check admin authorization
  useEffect(() => {
    if (!token) {
      navigate('/login');
    } else if (user && user.role !== 'admin') {
      toast.error('Access denied. Admin role required.');
      navigate('/');
    }
  }, [token, user, navigate]);

  // Setup form handling with default values
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: editProduct?.title || '',
      description: editProduct?.description || '',
      brand: editProduct?.brand || '',
      category: editProduct?.category || 'electronics',
      subCategory: editProduct?.subCategory || '',
      price: editProduct?.price || 0,
      discount: editProduct?.discount || 0,
      stock: editProduct?.stock || 0,
      images: editProduct?.images?.join(', ') || 'https://via.placeholder.com/600x400',
      colors: editProduct?.colors?.join(', ') || 'Black, Silver',
      sizes: editProduct?.sizes?.join(', ') || 'One Size',
    },
  });

  const onSubmit = async (data) => {
    // Process comma separated fields to arrays
    const formattedData = {
      ...data,
      price: Number(data.price),
      discount: Number(data.discount),
      stock: Number(data.stock),
      images: data.images.split(',').map((img) => img.trim()).filter(Boolean),
      colors: data.colors.split(',').map((c) => c.trim()).filter(Boolean),
      sizes: data.sizes.split(',').map((s) => s.trim()).filter(Boolean),
    };

    let res;
    if (isEditMode) {
      res = await dispatch(updateProduct({ id: editProduct._id, productData: formattedData }));
    } else {
      res = await dispatch(createProduct(formattedData));
    }

    if (createProduct.fulfilled.match(res) || updateProduct.fulfilled.match(res)) {
      toast.success(isEditMode ? 'Product updated successfully!' : 'Product added successfully!');
      navigate('/admin');
    } else {
      toast.error(res.payload || 'Action failed. Please check inputs.');
    }
  };

  return (
    <div className={styles.container}>
      {/* Breadcrumbs */}
      <nav className={styles.breadcrumbs}>
        <span onClick={() => navigate('/admin')} className={styles.breadcrumbLink}>
          Admin Panel
        </span>
        <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
          chevron_right
        </span>
        <span className={styles.breadcrumbActive}>
          {isEditMode ? 'Edit Product' : 'Add New Product'}
        </span>
      </nav>

      {/* Form Submission Wrapper */}
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Header Row */}
        <div className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>
              {isEditMode ? `Edit: ${editProduct.title}` : 'Add New Product'}
            </h1>
          </div>
          <div className={styles.actionsGroup}>
            <button 
              type="button" 
              onClick={() => navigate('/admin')} 
              className={styles.cancelBtn}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading} 
              className={styles.publishBtn}
            >
              <span className="material-symbols-outlined">publish</span>
              {loading ? 'Saving...' : isEditMode ? 'Update Product' : 'Publish Product'}
            </button>
          </div>
        </div>

        {/* Bento Grid Form Layout */}
        <div className={styles.formGrid}>
          {/* Left Column: Core Fields */}
          <div className={styles.leftCol}>
            {/* Basic Info Card */}
            <section className={styles.cardSection}>
              <h3 className={styles.sectionTitle}>Basic Information</h3>
              
              <div className={styles.formGroup}>
                <label className={styles.label}>Product Title *</label>
                <input
                  type="text"
                  placeholder="Enter product title..."
                  className={styles.input}
                  {...register('title', { required: 'Title is required' })}
                />
                {errors.title && <span className={styles.errorText}>{errors.title.message}</span>}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Description *</label>
                <textarea
                  placeholder="Enter detailed description..."
                  rows={5}
                  className={styles.textarea}
                  {...register('description', { required: 'Description is required' })}
                />
                {errors.description && <span className={styles.errorText}>{errors.description.message}</span>}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Brand Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sony, Apple, Nike"
                  className={styles.input}
                  {...register('brand', { required: 'Brand is required' })}
                />
                {errors.brand && <span className={styles.errorText}>{errors.brand.message}</span>}
              </div>
            </section>

            {/* Media URL Input Card */}
            <section className={styles.cardSection}>
              <h3 className={styles.sectionTitle}>Media / Image Assets</h3>
              <div className={styles.formGroup}>
                <label className={styles.label}>Image URLs (Comma separated) *</label>
                <input
                  type="text"
                  placeholder="e.g. https://domain.com/img1.jpg, https://domain.com/img2.jpg"
                  className={styles.input}
                  {...register('images', { required: 'At least one image URL is required' })}
                />
                <p className={styles.helperText}>Provide multiple image URLs separated by commas.</p>
                {errors.images && <span className={styles.errorText}>{errors.images.message}</span>}
              </div>
            </section>

            {/* Variants Card */}
            <section className={styles.cardSection}>
              <h3 className={styles.sectionTitle}>Product Variants</h3>
              
              <div className={styles.formGroup}>
                <label className={styles.label}>Colors Available (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Space Gray, Pearl White, Deep Navy"
                  className={styles.input}
                  {...register('colors')}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Sizes/Specs Available (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. S, M, L, XL or 128GB, 256GB"
                  className={styles.input}
                  {...register('sizes')}
                />
              </div>
            </section>
          </div>

          {/* Right Column: Sidebar Settings */}
          <div className={styles.rightCol}>
            {/* Pricing Box */}
            <section className={styles.cardSection}>
              <h3 className={styles.sectionTitle}>Pricing details</h3>
              
              <div className={styles.formGroup}>
                <label className={styles.label}>Base Price ($) *</label>
                <div className={styles.inputPrefix}>
                  <span className={styles.prefixText}>$</span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className={`${styles.input} ${styles.prefixedInput}`}
                    {...register('price', { required: 'Price is required', min: 0 })}
                  />
                </div>
                {errors.price && <span className={styles.errorText}>{errors.price.message}</span>}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Discount Percentage (%)</label>
                <input
                  type="number"
                  placeholder="0"
                  className={styles.input}
                  {...register('discount', { min: 0, max: 100 })}
                />
                <p className={styles.helperText}>Enter a value between 0 and 100.</p>
              </div>
            </section>

            {/* Taxonomy Box */}
            <section className={styles.cardSection}>
              <h3 className={styles.sectionTitle}>Categorization</h3>

              <div className={styles.formGroup}>
                <label className={styles.label}>Primary Category *</label>
                <select
                  className={styles.input}
                  {...register('category', { required: 'Category is required' })}
                >
                  <option value="electronics">Electronics</option>
                  <option value="fashion">Fashion</option>
                  <option value="home">Home &amp; Garden</option>
                  <option value="groceries">Groceries</option>
                  <option value="sports">Sports</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Sub-category Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Headphones, Men's Shirts, Smartwatches"
                  className={styles.input}
                  {...register('subCategory', { required: 'Sub-category is required' })}
                />
                {errors.subCategory && <span className={styles.errorText}>{errors.subCategory.message}</span>}
              </div>
            </section>

            {/* Inventory Box */}
            <section className={styles.cardSection}>
              <h3 className={styles.sectionTitle}>Inventory Control</h3>

              <div className={styles.formGroup}>
                <label className={styles.label}>Available Stock Quantity *</label>
                <input
                  type="number"
                  placeholder="0"
                  className={styles.input}
                  {...register('stock', { required: 'Stock is required', min: 0 })}
                />
                {errors.stock && <span className={styles.errorText}>{errors.stock.message}</span>}
              </div>
            </section>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AdminAddProduct;
