import React from 'react';

export default function MenuItemCard({ item, onAdd }) {
    let dietClass = 'type-veg';
    if (item.tags.includes('Non-Veg')) dietClass = 'type-non-veg';
    else if (item.tags.includes('Vegan')) dietClass = 'type-vegan';

    return (
        <div className="menu-card">
            <div className="card-header">
                <img
                    src={item.image}
                    alt={item.name}
                    className="card-image"
                    loading="lazy"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://placehold.co/400x300/1e293b/FFF?text=${encodeURIComponent(item.name)}`;
                    }}
                />
                <span className={`diet-badge ${dietClass}`}>{item.tags[0]}</span>
            </div>
            <div className="card-body">
                <div className="dish-title">{item.name}</div>
                <div className="dish-desc">{item.description}</div>
                <div className="dish-meta">
                    <span>{item.calories} kcal</span>
                    <span>{item.prepTime}</span>
                </div>
            </div>
            <div className="card-footer">
                <span className="price">₹{item.price}</span>
                <button className="add-btn" onClick={() => onAdd(item)}>Add +</button>
            </div>
        </div>
    );
}
