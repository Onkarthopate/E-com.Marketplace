import React from 'react';
import styles from './Footer.module.scss';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.column}>
          <div className={styles.title}>About Us</div>
          <span className={styles.link}>Company Information</span>
          <span className={styles.link}>Careers</span>
          <span className={styles.link}>Press Releases</span>
          <span className={styles.link}>Corporate Modern</span>
        </div>
        <div className={styles.column}>
          <div className={styles.title}>Help</div>
          <span className={styles.link}>Payments</span>
          <span className={styles.link}>Shipping</span>
          <span className={styles.link}>Cancellation & Returns</span>
          <span className={styles.link}>FAQ</span>
        </div>
        <div className={styles.column}>
          <div className={styles.title}>Consumer Policy</div>
          <span className={styles.link}>Return Policy</span>
          <span className={styles.link}>Terms Of Use</span>
          <span className={styles.link}>Security</span>
          <span className={styles.link}>Privacy</span>
        </div>
        <div className={styles.column}>
          <div className={styles.title}>Mail Us</div>
          <span className={styles.link}>marketplace-support@google.com</span>
          <span className={styles.link}>MarketPlace Desktop Suite</span>
          <span className={styles.link}>Project ID: 10012967617942914842</span>
        </div>
      </div>
      <hr className={styles.divider} />
      <div className={styles.bottomBar}>
        <div className={styles.copyright}>
          © 2026 MarketPlace. All rights reserved.
        </div>
        <div className={styles.bottomLinks}>
          <span className={styles.bottomLink}>Privacy Policy</span>
          <span className={styles.bottomLink}>Terms of Service</span>
          <span className={styles.bottomLink}>Help Center</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
