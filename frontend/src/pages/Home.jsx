import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/slices/productSlice';
import { toggleWishlist } from '../store/slices/authSlice';
import { toast } from 'react-toastify';
import styles from './Home.module.scss';

const Home = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { products, loading } = useSelector((state) => state.products);
  const { token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleWishlistToggle = (e, productId) => {
    e.stopPropagation();
    if (!token) {
      toast.info('Please sign in to add items to your wishlist');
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

  const navigateToProduct = (id) => {
    navigate(`/product/${id}`);
  };

  // Determine if a product is in wishlist
  const isWishlisted = (id) => {
    return user?.wishlist?.includes(id) || false;
  };

  // Categories list with images matching Stitch UI
  const categoriesList = [
    {
      name: 'Electronics',
      desc: 'Laptops, Phones & Wearables',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuATFMRRphh1Ln5x6-PeNP8nDM14BTnVFu8PEDFo1O_H99afzcjafCOCeZGSlkv5wiDhhMCb7sL7RKqlHS2pOucolf6ggl1wbsuts3kgOBX8Fyexl4wfjoxZ6vFcSbNRmIAnCFwJtPQFvIXKth4WYxnwdIKrLxMsi7a5Z43DSiqHDey3HZyVY_lFq66AIsm_DErRruLUwX8wJgHaNlaHh4_AWvo1Tr1buf5Qkfq6ApKWSIQMbCoSCdyUE7a2TpUbgr6cKDTel4W4u-Pk',
      className: styles.largeCard,
      path: '/products?category=Electronics'
    },
    {
      name: 'Fashion',
      desc: 'Apparel & Accessories',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCZqcdmJjQ7ihcGPscriV1v1Ogk6KqZ8nsJmVZJrdR0UZmduRc5A15Oq4b2psCxyThwo-oIPoCn9_ztkHXAcbZIX_AJVACAdgFXl06bIku4b-LHn88aF_S6qdSiM-JwfVq_m57-SuMuU7y6DnWUqIqbyjVatvBCmIIfRWJiKGgmguxp01JlCBcg563VxggEzpeFOTz90zfbpVMuUAu3tgdRd64oe7w9e0ck1HVdqd4e5aypfvvxjscRbiOmk9h1EAgHOAEF-zdBTDXv',
      className: styles.bentoCard,
      path: '/products?category=Fashion'
    },
    {
      name: 'Home & Living',
      desc: 'Decor & Essentials',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC2u1rqstiLYKknZG6XNwWI-eWvs3bk2FpBOOBoE8T4bniSsowyDMHBdg1q7Uaxui_GB9mkYFJUzPxkUgqJHMx_zv0VlgxFd_hHUqvfwTU8N9bMu2mvn7gZMeS4Etzt18QLRnQJNAtQWfOypJLdM4facguIiOY2dzrwdcW48xU92J-jTdUcTaHkG1KeUogapm7lqQd5OQyYqJXIDb3xp9Y3nXnfh7HbX8p7vTzD6YJiZEIqM2rY32A3s5AHDiGkelo18vMfGSYBy_-1',
      className: styles.bentoCard,
      path: '/products?category=Home%20%26%20Living'
    },
    {
      name: 'Footwear Collection',
      desc: 'Sneakers & Casuals',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCQtrb674dYbofCvwgZp-qtYzp1ZIgStfiaeUlwp9QI4d-a578AsmGUKESMAdus2sb5vzNJbzeZR2HqPDq5OlekyKcxwOeRz0H7ssOt1d4GC84iCvOA-LeiNj1WNyw7TLFjPMoqrEdnt93W7LABJpYs1_MXhumB8bS6n8udCdbrxpvVSeO7_D1nAVmc4WKkY76NN-frI93SlvVkjEk-bh0BsG0ImCG5y2K-ySwUoBp0_Y56hHVu2AToiwWr59obauw6OcEzQiKNqos3',
      className: styles.mediumCard,
      path: '/products?category=Fashion&subCategory=Footwear'
    }
  ];

  return (
    <div className={styles.homeContainer}>
      {/* Hero Banner Section */}
      <section className={styles.heroSection}>
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9GBAaiZnWGpsVFcXzN2wiokDKdQl40-rPXK4jDJKojqz8-Mr4s-snX8mScLwXUna9ffsLCh8bzkOTeP8NVgqla0squayAKgk6swRK0kEQwhmd7f-UO3FnLnlx7lIRHaTWv8lScoMZTFFG8GWP7kUZPcGZzJPrUFyaI66t5XgxOXIkvHw8d7TAETUAE7GFLh6fb738DWPZjK5xozB0FFNEAd65PfQ4hMgS6aWaKC4GDquWcNDTRX_Ou8iFwHGw3w-Vsx99zGpx85Ik"
          alt="Festival Sale Banner"
          className={styles.heroImg}
        />
        <div className={styles.heroOverlay}>
          <div className={styles.heroContent}>
            <h2 className={styles.heroTitle}>Mega Festival Sale</h2>
            <p className={styles.heroDesc}>
              Up to 70% off on top brands. Electronics, Fashion, Home, and more. Limited time offer.
            </p>
            <button
              onClick={() => navigate('/products')}
              className={styles.heroBtn}
            >
              Shop Now
            </button>
          </div>
        </div>
      </section>

      {/* Categories Grid (Bento Style) */}
      <section className="container-max" style={{ paddingLeft: 0, paddingRight: 0 }}>
        <h3 className={styles.sectionTitle}>Shop by Category</h3>
        <div className={styles.bentoGrid}>
          {categoriesList.map((cat, index) => (
            <div
              key={index}
              className={`${styles.bentoCard} ${cat.className}`}
              onClick={() => navigate(cat.path)}
            >
              <img src={cat.image} alt={cat.name} className={styles.bentoImg} />
              <div className={styles.bentoOverlay}>
                <h4 className={styles.bentoTitle}>{cat.name}</h4>
                <p className={styles.bentoDesc}>{cat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="container-max" style={{ paddingLeft: 0, paddingRight: 0 }}>
        <div className={styles.bestSellersHeader}>
          <h3 className={styles.sectionTitle} style={{ marginBottom: 0 }}>
            Best Sellers
          </h3>
          <span onClick={() => navigate('/products')} className={styles.viewAll}>
            View All
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>Loading best sellers...</div>
        ) : (
          <div className={styles.productsGrid}>
            {products.slice(0, 5).map((product) => {
              const discountedPrice = product.price * (1 - product.discount / 100);
              return (
                <div
                  key={product._id}
                  className={styles.productCard}
                  onClick={() => navigateToProduct(product._id)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={styles.cardMedia}>
                    {product.discount > 0 && (
                      <span className={styles.cardBadge}>-{product.discount}%</span>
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
                      src={
                        product.images?.[0] ||
                        'https://lh3.googleusercontent.com/aida-public/AB6AXuCZZrEI-dn54nyRIMZ_accH3FruPebEDvi_VIc1L3ioOqOICIOl2wl6o6RI5ASrD2Qafx8yADmeA0SrRjCj9hIfKan6SeFVdfVdpo0TtBpOwWGd7TkVxRPpeOoGqNJK_NlPpNQj1AEtJCwSWZu1CDorHp6hlN2gJw-r8OBOIF0FI5lQeyb2MHBCapuio5ZinFCFbKpN4azpe77gafcmMcg6hesYNdGwYl55X2nbcnYaPwC9NcxmnZe_RPxrw5MKdCQmMky4AlfAScPp'
                      }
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
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
