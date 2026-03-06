import React from 'react';
import MenuItemCard from './MenuItemCard';
import { motion } from 'framer-motion';

export default function MenuGrid({ items, onAddToCart }) {
    if (items.length === 0) {
        return (
            <div className="placeholder-visual" style={{ textAlign: 'center', marginTop: '20%', color: '#94a3b8' }}>
                <p>No items found matching your criteria.</p>
            </div>
        );
    }

    return (
        <div className="menu-grid">
            {items.map(item => (
                <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <MenuItemCard item={item} onAdd={onAddToCart} />
                </motion.div>
            ))}
        </div>
    );
}
