import React from 'react';
import type { CartItem as CartItemType } from '../services/cartService';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (itemId: number, quantity: number) => void;
  onRemove: (itemId: number) => void;
}

const CartItem: React.FC<CartItemProps> = ({ item, onUpdateQuantity, onRemove }) => {
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuantity = parseInt(e.target.value, 10);
    if (!isNaN(newQuantity)) {
      onUpdateQuantity(item.id, newQuantity);
    }
  };

  return (
    <div className="cart-item">
      <div className="cart-item-image">
        <img src={item.movie.imageURL} alt={item.movie.name} />
      </div>
      <div className="cart-item-details">
        <h3>{item.movie.name}</h3>
        <p className="cart-item-price">${item.movie.price.toFixed(2)}</p>
      </div>
      <div className="cart-item-actions">
        <div className="quantity-control">
          <button 
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} 
            disabled={item.quantity <= 1}
          >-</button>
          <input 
            type="number" 
            value={item.quantity} 
            onChange={handleQuantityChange} 
            min="1" 
          />
          <button 
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
          >+</button>
        </div>
        <button className="remove-btn" onClick={() => onRemove(item.id)}>
          Remove
        </button>
      </div>
      <div className="cart-item-total">
        <p>Total: ${(item.movie.price * item.quantity).toFixed(2)}</p>
      </div>
    </div>
  );
};

export default CartItem;
