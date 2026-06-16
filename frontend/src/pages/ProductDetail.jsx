import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById, addReview, clearProductStatus, clearCurrentProduct } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/authSlice';
import { toast } from 'react-toastify';
import styles from './ProductDetail.module.scss';

const ProductDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { product, detailLoading, error, success } = useSelector((state) => state.products);
  const { token, user } = useSelector((state) => state.auth);

  // Detail selection states
  const [selectedImg, setSelectedImg] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  
  // Tab control
  const [activeTab, setActiveTab] = useState('Description');

  // Review Form States
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Fetch product on mount / ID change
  useEffect(() => {
    dispatch(fetchProductById(id));
    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [id, dispatch]);

  // Set default selection values once product loads
  useEffect(() => {
    if (product) {
      setSelectedImg(product.images?.[0] || 'https://via.placeholder.com/400');
      setSelectedColor(product.colors?.[0] || '');
      setSelectedSize(product.sizes?.[0] || '');
      setQuantity(1);
    }
  }, [product]);

  // Handle review submit success
  useEffect(() => {
    if (success && activeTab === 'Reviews') {
      toast.success('Review added successfully!');
      setReviewComment('');
      setReviewRating(5);
      dispatch(fetchProductById(id)); // refresh details
      dispatch(clearProductStatus());
    }
  }, [success, activeTab, id, dispatch]);

  const handleQtyChange = (val) => {
    const qty = Math.max(1, Math.min(val, product.stock || 10));
    setQuantity(qty);
  };

  const handleAddToCart = async () => {
    if (!token) {
      toast.info('Please sign in to add items to your cart');
      navigate('/login');
      return;
    }
    const res = await dispatch(
      addToCart({
        productId: product._id,
        quantity,
        color: selectedColor,
        size: selectedSize,
      })
    );
    if (addToCart.fulfilled.match(res)) {
      toast.success(`${product.title} added to cart!`);
    }
  };

  const handleBuyNow = async () => {
    if (!token) {
      toast.info('Please sign in to purchase');
      navigate('/login');
      return;
    }
    const res = await dispatch(
      addToCart({
        productId: product._id,
        quantity,
        color: selectedColor,
        size: selectedSize,
      })
    );
    if (addToCart.fulfilled.match(res)) {
      navigate('/checkout');
    }
  };

  const handleWishlistToggle = () => {
    if (!token) {
      toast.info('Please sign in to manage wishlist');
      navigate('/login');
      return;
    }
    dispatch(toggleWishlist(product._id));
    const isFav = user?.wishlist?.includes(product._id);
    if (isFav) {
      toast.success('Removed from wishlist');
    } else {
      toast.success('Added to wishlist');
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!token) {
      toast.info('Please sign in to submit a review');
      navigate('/login');
      return;
    }
    if (!reviewComment.trim()) {
      toast.error('Please write a review comment');
      return;
    }
    dispatch(
      addReview({
        id: product._id,
        reviewData: { rating: reviewRating, comment: reviewComment },
      })
    );
  };

  const isWishlisted = () => {
    return user?.wishlist?.includes(product?._id) || false;
  };

  if (detailLoading) {
    return <div style={{ textAlign: 'center', padding: '100px' }}>Loading product details...</div>;
  }

  if (error && !product) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <h2>Error loading product</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')} style={{ padding: '8px 16px', cursor: 'pointer' }}>Back to Home</button>
      </div>
    );
  }

  if (!product) return null;

  const discountedPrice = product.price * (1 - product.discount / 100);

  return (
    <div className={styles.detailLayout}>
      {/* Breadcrumbs */}
      <nav className={styles.breadcrumbs}>
        <span onClick={() => navigate('/')} className={styles.breadcrumbLink}>
          Home
        </span>
        <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
          chevron_right
        </span>
        <span onClick={() => navigate(`/products?category=${product.category}`)} className={styles.breadcrumbLink}>
          {product.category}
        </span>
        <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
          chevron_right
        </span>
        <span className={styles.breadcrumbActive}>{product.title}</span>
      </nav>

      {/* Main Info Hero Section */}
      <div className={styles.heroRow}>
        {/* Left Column: Image Gallery */}
        <div className={styles.galleryCol}>
          {/* Thumbnails */}
          <div className={styles.thumbnails}>
            {product.images?.map((img, index) => (
              <button
                key={index}
                onClick={() => setSelectedImg(img)}
                className={`${styles.thumbBtn} ${selectedImg === img ? styles.activeThumb : ''}`}
              >
                <img src={img} alt={`Thumbnail ${index + 1}`} className={styles.thumbImg} />
              </button>
            ))}
          </div>
          {/* Main View */}
          <div className={styles.mainImageWrapper}>
            {product.discount > 0 && (
              <div className={styles.badges}>
                <span className={`${styles.badge} ${styles.bestSeller}`}>Best Seller</span>
                <span className={`${styles.badge} ${styles.discount}`}>-{product.discount}% Off</span>
              </div>
            )}
            <button
              onClick={handleWishlistToggle}
              className={`${styles.wishlistBtn} ${isWishlisted() ? styles.isFav : ''}`}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: `'FILL' ${isWishlisted() ? 1 : 0}` }}
              >
                favorite
              </span>
            </button>
            <img src={selectedImg} alt={product.title} className={styles.mainImg} />
          </div>
        </div>

        {/* Right Column: Info & Details */}
        <div className={styles.infoCol}>
          <div>
            <span className={styles.brandName}>{product.brand}</span>
            <h1 className={styles.productTitle}>{product.title}</h1>
            
            {/* Ratings */}
            <div className={styles.ratingRow}>
              <div className={styles.ratingStars}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined"
                    style={{
                      fontSize: '18px',
                      fontVariationSettings: `'FILL' ${
                        i < Math.floor(product.ratings || 4.5) ? 1 : 0
                      }`,
                    }}
                  >
                    star
                  </span>
                ))}
              </div>
              <span className={styles.reviewsLink} onClick={() => setActiveTab('Reviews')}>
                {product.ratings?.toFixed(1) || '4.5'} ({product.reviews?.length || 12} reviews)
              </span>
            </div>
          </div>

          <hr className={styles.divider} />

          {/* Pricing */}
          <div>
            <div className={styles.priceRow}>
              <span className={styles.price}>${discountedPrice.toFixed(2)}</span>
              {product.discount > 0 && (
                <span className={styles.oldPrice}>${product.price.toFixed(2)}</span>
              )}
            </div>
            {product.discount > 0 && (
              <p className={styles.saleTimer}>Special Offer Price - Limited Stock!</p>
            )}
          </div>

          <hr className={styles.divider} />

          {/* Color Selector */}
          {product.colors?.length > 0 && (
            <div className={styles.selectSection}>
              <h3 className={styles.selectTitle}>
                Color: <span className={styles.selectValue}>{selectedColor}</span>
              </h3>
              <div className={styles.colorOptions}>
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`${styles.colorCircle} ${selectedColor === color ? styles.activeColor : ''}`}
                    style={{ backgroundColor: color.toLowerCase() }}
                    title={color}
                  ></button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes?.length > 0 && (
            <div className={styles.selectSection}>
              <h3 className={styles.selectTitle}>
                Size: <span className={styles.selectValue}>{selectedSize}</span>
              </h3>
              <div className={styles.sizeOptions}>
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`${styles.sizeBox} ${selectedSize === size ? styles.activeSize : ''}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector & Buy Actions */}
          <div className={styles.actionsSection}>
            <div className={styles.qtyRow}>
              <div className={styles.qtyPicker}>
                <button onClick={() => handleQtyChange(quantity - 1)} className={styles.qtyBtn}>
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => handleQtyChange(parseInt(e.target.value) || 1)}
                  className={styles.qtyInput}
                />
                <button onClick={() => handleQtyChange(quantity + 1)} className={styles.qtyBtn}>
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
              <span className={styles.stockAlert}>
                {product.stock > 0 ? `In Stock (Only ${product.stock} items left!)` : 'Out of Stock'}
              </span>
            </div>

            <div className={styles.btnRow}>
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className={styles.cartBtn}
              >
                <span className="material-symbols-outlined">shopping_cart</span>
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className={styles.buyBtn}
              >
                Buy Now
              </button>
            </div>

            {/* Trust Badges */}
            <div className={styles.trustBadges}>
              <div className={styles.badgeItem}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  local_shipping
                </span>
                Free Shipping
              </div>
              <div className={styles.badgeItem}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  assignment_return
                </span>
                30-Day Returns
              </div>
              <div className={styles.badgeItem}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  verified_user
                </span>
                2-Year Warranty
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className={styles.tabsContainer}>
        <div className={styles.tabsHeader}>
          {['Description', 'Specifications', 'Reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`${styles.tabBtn} ${activeTab === tab ? styles.activeTab : ''}`}
            >
              {tab === 'Reviews' ? `Reviews (${product.reviews?.length || 0})` : tab}
            </button>
          ))}
        </div>
        <div className={styles.tabContent}>
          {activeTab === 'Description' && (
            <div>
              <p>{product.description}</p>
            </div>
          )}

          {activeTab === 'Specifications' && (
            <div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #eceef1' }}>
                    <td style={{ padding: '12px', fontWeight: '600', width: '30%' }}>Brand</td>
                    <td style={{ padding: '12px' }}>{product.brand}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #eceef1' }}>
                    <td style={{ padding: '12px', fontWeight: '600' }}>Category</td>
                    <td style={{ padding: '12px' }}>{product.category}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #eceef1' }}>
                    <td style={{ padding: '12px', fontWeight: '600' }}>Subcategory</td>
                    <td style={{ padding: '12px' }}>{product.subCategory}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #eceef1' }}>
                    <td style={{ padding: '12px', fontWeight: '600' }}>Available Sizes</td>
                    <td style={{ padding: '12px' }}>{product.sizes?.join(', ') || 'N/A'}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #eceef1' }}>
                    <td style={{ padding: '12px', fontWeight: '600' }}>Available Colors</td>
                    <td style={{ padding: '12px' }}>{product.colors?.join(', ') || 'N/A'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'Reviews' && (
            <div>
              {/* Write Review Form */}
              <form onSubmit={handleReviewSubmit} className={styles.addReviewForm}>
                <h4 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#002b68' }}>
                  Write a Customer Review
                </h4>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Rating (1-5 Stars)</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(parseInt(e.target.value))}
                    className={styles.input}
                    style={{ width: '120px', height: '40px' }}
                  >
                    <option value={5}>5 - Excellent</option>
                    <option value={4}>4 - Very Good</option>
                    <option value={3}>3 - Good</option>
                    <option value={2}>2 - Fair</option>
                    <option value={1}>1 - Poor</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Your Comment</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe your experience with this product..."
                    className={styles.textarea}
                  ></textarea>
                </div>
                <button type="submit" className={styles.buyBtn} style={{ height: '40px', width: '150px' }}>
                  Submit Review
                </button>
              </form>

              {/* Reviews List */}
              {product.reviews?.length === 0 ? (
                <p style={{ marginTop: '24px', color: '#75777c' }}>No reviews yet. Be the first to review this product!</p>
              ) : (
                <div className={styles.reviewsList}>
                  {product.reviews?.map((review, idx) => (
                    <div key={idx} className={styles.reviewItem}>
                      <div className={styles.reviewHeader}>
                        <span className={styles.reviewerName}>{review.name}</span>
                        <span className={styles.reviewDate}>
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className={styles.ratingStars}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className="material-symbols-outlined"
                            style={{
                              fontSize: '14px',
                              fontVariationSettings: `'FILL' ${i < review.rating ? 1 : 0}`,
                            }}
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <p className={styles.reviewComment}>{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
