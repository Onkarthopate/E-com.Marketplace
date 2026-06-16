import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/authSlice';
import { toast } from 'react-toastify';
import styles from './ProductList.module.scss';

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

const ProductList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = useQuery();

  const { products, loading } = useSelector((state) => state.products);
  const { token, user } = useSelector((state) => state.auth);

  // Read URL params
  const categoryParam = queryParams.get('category') || '';
  const subCategoryParam = queryParams.get('subCategory') || '';
  const searchParam = queryParams.get('search') || '';

  // Local Filter States
  const [selectedSub, setSelectedSub] = useState(subCategoryParam);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedRating, setSelectedRating] = useState('');
  const [sortBy, setSortBy] = useState('Recommended');

  // Trigger api fetch on parameters change
  useEffect(() => {
    const filters = {
      category: categoryParam,
      subCategory: selectedSub || subCategoryParam,
      search: searchParam,
      minPrice,
      maxPrice,
      sort: getSortQueryValue(sortBy),
    };
    
    if (selectedBrands.length > 0) {
      filters.brand = selectedBrands[0]; // simplistic filter by first selected brand
    }

    dispatch(fetchProducts(filters));
  }, [dispatch, categoryParam, subCategoryParam, searchParam, selectedSub, selectedBrands, sortBy, location.search]);

  const getSortQueryValue = (label) => {
    switch (label) {
      case 'Price: Low to High': return 'priceAsc';
      case 'Price: High to Low': return 'priceDesc';
      case 'Newest Arrivals': return 'newest';
      default: return '';
    }
  };

  const handleBrandChange = (brand) => {
    if (selectedBrands.includes(brand)) {
      setSelectedBrands(selectedBrands.filter((b) => b !== brand));
    } else {
      setSelectedBrands([...selectedBrands, brand]);
    }
  };

  const applyPriceFilter = () => {
    const filters = {
      category: categoryParam,
      subCategory: selectedSub || subCategoryParam,
      search: searchParam,
      minPrice,
      maxPrice,
      sort: getSortQueryValue(sortBy),
    };
    dispatch(fetchProducts(filters));
  };

  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    if (!token) {
      toast.info('Please sign in to add items to your cart');
      navigate('/login');
      return;
    }
    const res = await dispatch(
      addToCart({
        productId: product._id,
        quantity: 1,
        color: product.colors?.[0] || '',
        size: product.sizes?.[0] || '',
      })
    );
    if (addToCart.fulfilled.match(res)) {
      toast.success(`${product.title} added to cart!`);
    }
  };

  const handleBuyNow = async (e, product) => {
    e.stopPropagation();
    if (!token) {
      toast.info('Please sign in to check out');
      navigate('/login');
      return;
    }
    
    // Add to cart first, then navigate to checkout
    const res = await dispatch(
      addToCart({
        productId: product._id,
        quantity: 1,
        color: product.colors?.[0] || '',
        size: product.sizes?.[0] || '',
      })
    );
    
    if (addToCart.fulfilled.match(res)) {
      navigate('/checkout');
    }
  };

  const handleWishlistToggle = (e, productId) => {
    e.stopPropagation();
    if (!token) {
      toast.info('Please sign in to manage wishlist');
      navigate('/login');
      return;
    }
    dispatch(toggleWishlist(productId));
    const isFav = user?.wishlist?.includes(productId);
    if (isFav) {
      toast.success('Removed from wishlist');
    } else {
      toast.success('Added to wishlist');
    }
  };

  const isWishlisted = (id) => {
    return user?.wishlist?.includes(id) || false;
  };

  // Static list of available brands
  const brands = ['TechPro', 'GigaBytes', 'NovaTech', 'OmniSystems'];

  return (
    <div className={styles.productListLayout}>
      {/* Sidebar Filters */}
      <aside className={styles.sidebar}>
        <div className={styles.breadcrumbs}>
          <span onClick={() => navigate('/')} className={styles.breadcrumbLink}>
            Home
          </span>
          <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
            chevron_right
          </span>
          {categoryParam && (
            <>
              <span onClick={() => navigate(`/products?category=${categoryParam}`)} className={styles.breadcrumbLink}>
                {categoryParam}
              </span>
              <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
                chevron_right
              </span>
            </>
          )}
          <span className={styles.breadcrumbActive}>
            {selectedSub || 'All Products'}
          </span>
        </div>

        <div className={styles.filterBox}>
          <h3 className={styles.filterHeader}>Filters</h3>

          {/* Subcategory list */}
          {categoryParam === 'Electronics' && (
            <div className={styles.filterSection}>
              <h4 className={styles.filterTitle}>Subcategory</h4>
              <ul className={styles.filterList}>
                {['Laptops', 'Desktops', 'Tablets', 'Accessories'].map((sub) => (
                  <li
                    key={sub}
                    onClick={() => setSelectedSub(selectedSub === sub ? '' : sub)}
                    className={styles.filterItem}
                    style={{
                      fontWeight: selectedSub === sub ? '700' : '400',
                      color: selectedSub === sub ? '#fb641b' : '#191c1e',
                    }}
                  >
                    {sub}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Price Range Filter */}
          <div className={styles.filterSection}>
            <h4 className={styles.filterTitle}>Price Range</h4>
            <div className={styles.priceRangeInputs}>
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className={styles.priceInput}
              />
              <span style={{ color: '#75777c' }}>-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className={styles.priceInput}
              />
            </div>
            <button onClick={applyPriceFilter} className={styles.applyBtn}>
              Apply
            </button>
          </div>

          {/* Brand Checklist */}
          <div className={styles.filterSection}>
            <h4 className={styles.filterTitle}>Brand</h4>
            <ul className={styles.filterList}>
              {brands.map((brand) => (
                <li key={brand} className={styles.filterItem}>
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand)}
                    onChange={() => handleBrandChange(brand)}
                    style={{ accentColor: '#fb641b' }}
                  />
                  <span>{brand}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Rating filter */}
          <div className={styles.filterSection}>
            <h4 className={styles.filterTitle}>Rating</h4>
            <ul className={styles.filterList}>
              <li className={styles.filterItem}>
                <input
                  type="radio"
                  name="rating"
                  checked={selectedRating === '4.5'}
                  onChange={() => setSelectedRating('4.5')}
                  style={{ accentColor: '#fb641b' }}
                />
                <div className={styles.ratingStars}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <span key={i} className="material-symbols-outlined" style={{ fontSize: '16px', fontVariationSettings: "'FILL' 1" }}>star</span>
                  ))}
                  <span className="material-symbols-outlined" style={{ fontSize: '16px', fontVariationSettings: "'FILL' 1" }}>star_half</span>
                </div>
                <span style={{ fontSize: '12px', color: '#75777c' }}>& Up</span>
              </li>
              <li className={styles.filterItem}>
                <input
                  type="radio"
                  name="rating"
                  checked={selectedRating === '4.0'}
                  onChange={() => setSelectedRating('4.0')}
                  style={{ accentColor: '#fb641b' }}
                />
                <div className={styles.ratingStars}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <span key={i} className="material-symbols-outlined" style={{ fontSize: '16px', fontVariationSettings: "'FILL' 1" }}>star</span>
                  ))}
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>star</span>
                </div>
                <span style={{ fontSize: '12px', color: '#75777c' }}>& Up</span>
              </li>
            </ul>
          </div>
        </div>
      </aside>

      {/* Main Grid Area */}
      <main className={styles.mainContent}>
        {/* Sort & Stats Bar */}
        <div className={styles.sortHeader}>
          <div className={styles.resultsCount}>
            Showing <span className={styles.boldText}>{products.length > 0 ? 1 : 0}-{products.length}</span> of{' '}
            <span className={styles.boldText}>{products.length}</span> products
          </div>
          <div>
            <label style={{ fontSize: '14px', color: '#44474c', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Sort by:
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={styles.sortSelect}
              >
                <option>Recommended</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Newest Arrivals</option>
              </select>
            </label>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>Loading products...</div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #c5c6cc' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '64px', color: '#75777c', marginBottom: '16px' }}>
              search_off
            </span>
            <h3 style={{ margin: 0, color: '#191c1e' }}>No products found matching your search.</h3>
            <p style={{ color: '#44474c', marginTop: '8px' }}>Try adjusting your filters or search keywords.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {products.map((product) => {
              const discountedPrice = product.price * (1 - product.discount / 100);
              return (
                <div
                  key={product._id}
                  className={styles.productCard}
                  onClick={() => navigate(`/product/${product._id}`)}
                >
                  <div className={styles.cardMedia}>
                    {product.discount > 0 && (
                      <span className={styles.badge}>-{product.discount}%</span>
                    )}
                    <button
                      onClick={(e) => handleWishlistToggle(e, product._id)}
                      className={`${styles.wishlistBtn} ${
                        isWishlisted(product._id) ? styles.isFav : ''
                      }`}
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{
                          fontVariationSettings: `'FILL' ${
                            isWishlisted(product._id) ? 1 : 0
                          }`,
                        }}
                      >
                        favorite
                      </span>
                    </button>
                    <img
                      src={product.images?.[0] || 'https://via.placeholder.com/200'}
                      alt={product.title}
                      className={styles.productImg}
                    />
                  </div>
                  <div className={styles.cardContent}>
                    <h4 className={styles.productTitle}>{product.title}</h4>
                    <div className={styles.ratingRow}>
                      <div className={styles.ratingStars}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className="material-symbols-outlined"
                            style={{
                              fontSize: '14px',
                              fontVariationSettings: `'FILL' ${
                                i < Math.floor(product.ratings || 4.5) ? 1 : 0
                              }`,
                            }}
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <span className={styles.ratingCount}>
                        ({product.reviews?.length || 12})
                      </span>
                    </div>
                    <div className={styles.priceRow}>
                      <span className={styles.price}>
                        ${discountedPrice.toFixed(2)}
                      </span>
                      {product.discount > 0 && (
                        <span className={styles.oldPrice}>
                          ${product.price.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className={styles.cardActions}>
                      <button
                        onClick={(e) => handleAddToCart(e, product)}
                        className={styles.addToCartBtn}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                          add_shopping_cart
                        </span>
                        Add to Cart
                      </button>
                      <button
                        onClick={(e) => handleBuyNow(e, product)}
                        className={styles.buyNowBtn}
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProductList;
