import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
    return (
        <nav style={styles.nav}>
            <h1 style={styles.logo}>Civic Admin</h1>
            <ul style={styles.navLinks}>
                <li><Link to="/" style={styles.link}>Dashboard</Link></li>
                <li><Link to="/complaints" style={styles.link}>Complaints</Link></li>
            </ul>
        </nav>
    );
};

const styles = {
    nav: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        backgroundColor: '#333',
        color: '#fff',
    },
    logo: {
        margin: 0,
    },
    navLinks: {
        display: 'flex',
        listStyle: 'none',
        gap: '1rem',
    },
    link: {
        color: '#fff',
        textDecoration: 'none',
        fontWeight: 'bold',
    },
};

export default Navbar;
