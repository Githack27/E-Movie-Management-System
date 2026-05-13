import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import CartItem from './CartItem';
import PayPalButtonsUI from './PayPalButtonsUI';
import './ShoppingCart.css';

const ShoppingCart: React.FC = () => {
  const { cart, loading, error, updateQuantity, removeItem, clearCart } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);
  const navigate = useNavigate();

  if (loading) {
    return <div className="cart-loading">Loading your shopping cart...</div>;
  }

  if (error) {
    return <div className="cart-error">{error}</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="empty-cart">
        <h2>Your Shopping Cart is Empty</h2>
        <p>Browse our catalog to find something you'll love!</p>
        <button onClick={() => navigate('/')} className="back-btn">Back to Catalog</button>
      </div>
    );
  }

  const totalAmount = cart.items.reduce(
    (total, item) => total + item.movie.price * item.quantity, 
    0
  );

  return (
    <div className="shopping-cart-container">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <button className="clear-cart-btn" onClick={clearCart}>Clear Cart</button>
      </div>
      
      <div className="cart-items-list">
        {cart.items.map((item) => (
          <CartItem
            key={item.id}
            item={item}
            onUpdateQuantity={updateQuantity}
            onRemove={removeItem}
          />
        ))}
      </div>

      <div className="cart-summary">
        <div className="summary-details">
          <div className="summary-row">
            <span>Items:</span>
            <span>{cart.items.length}</span>
          </div>
          <div className="summary-row total-row">
            <span>Total:</span>
            <span>${totalAmount.toFixed(2)}</span>
          </div>
        </div>
        <div className="cart-actions">
          {!showCheckout ? (
            <button className="checkout-btn" onClick={() => setShowCheckout(true)}>Proceed to Checkout</button>
          ) : (
            <div className="checkout-section">
              <h3>Secure Checkout</h3>
              <PayPalButtonsUI 
                totalAmount={totalAmount}
                onSuccess={() => {
                  alert('Payment successful!');
                  clearCart();
                  navigate('/orders');
                }}
                onError={(err) => alert('Payment failed: ' + err.message)}
                onCancel={() => setShowCheckout(false)}
              />
              <button className="cancel-checkout-btn" onClick={() => setShowCheckout(false)}>Cancel</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShoppingCart;
