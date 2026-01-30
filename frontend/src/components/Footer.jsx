import React from "react";

const Footer = () => {
  return (
    <footer style={{ padding: '4rem 1rem', background: 'black', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '3rem' }}>
        <div>
          <h3 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'white', fontFamily: 'var(--font-display)', fontWeight: '400' }}>Munnar.me</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>Curating the finest experiences in the heart of Kerala's tea gardens.</p>
        </div>
        <div>
          <h4 style={{ marginBottom: '1rem', color: 'white' }}>Contact</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li>hello@munnar.me</li>
            <li>+91 987 654 3210</li>
            <li>Munnar, Kerala, India</li>
          </ul>
        </div>
        <div>
          <h4 style={{ marginBottom: '1rem', color: 'white' }}>Social</h4>
          <div style={{ display: 'flex', gap: '1rem' }}>
            {['Instagram', 'Twitter', 'Facebook'].map(social => (
              <a key={social} href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>{social}</a>
            ))}
          </div>
        </div>
      </div>
      <div style={{ textAlign: 'center', marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        © {new Date().getFullYear()} Munnar.me. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;

