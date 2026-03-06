import React from 'react';
import { ShoppingCart, Receipt } from 'lucide-react';

export default function Header({ cartCount, onShowBill, onNavigate }) {
    return (
        <header className="app-header">
            <div className="logo" onClick={() => onNavigate('home')} style={{ cursor: 'pointer' }}>
                <span style={{ fontSize: '1.8rem' }}>🍽️</span>
                <span>Geethesh H S AI</span>
            </div>

            <nav className="main-nav">
                <button className="nav-link" onClick={() => onNavigate('home')}>Home</button>
                <button className="nav-link" onClick={() => onNavigate('filter_tag', 'Veg')}>Veg</button>
                <button className="nav-link" onClick={() => onNavigate('filter_tag', 'Non-Veg')}>Non Veg</button>
                <button className="nav-link" onClick={() => onNavigate('filter_tag', 'Beverages')}>Drinks</button>
                <button className="nav-link" onClick={() => onNavigate('explore')}>Explore Menu</button>
            </nav>

            <div className="header-controls">
                <button className="bill-btn" onClick={onShowBill}>
                    <Receipt size={18} />
                    Bill
                </button>
                <button className="icon-btn" aria-label="View Cart" onClick={onShowBill}>
                    <ShoppingCart size={24} />
                    {cartCount > 0 && <span className="badge">{cartCount}</span>}
                </button>
            </div>
        </header>
    );
}
