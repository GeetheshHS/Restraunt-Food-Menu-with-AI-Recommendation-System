import React, { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';

export default function BillModal({ cart, onClose, onClearCart }) {
    const [paymentStatus, setPaymentStatus] = useState(null); // 'success' or null

    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + tax;

    const handlePayment = (method) => {
        if (method === 'UPI') {
            // UPI Deep Link Logic
            // In a real scenario, this opens UPI apps on mobile.
            // Format: upi://pay?pa=merchant@okicici&pn=MerchantName&am=Amount&cu=INR
            // We use a dummy VPA 'restaurant@upi'
            const upiLink = `upi://pay?pa=restaurant@upi&pn=GourmetAI&am=${total}&cu=INR`;

            // Try to redirect
            window.location.href = upiLink;

            // On desktop this likely does nothing or asks for an app, so we show success UI anyway for the demo
            setTimeout(() => {
                setPaymentStatus('success');
            }, 1000);
        } else {
            // Cash/Card Simulation
            setPaymentStatus('success');
        }
    };

    if (paymentStatus === 'success') {
        return (
            <div className="modal-overlay">
                <div className="modal-content" style={{ textAlign: 'center' }}>
                    <CheckCircle size={64} postion="center" color="#22c55e" style={{ margin: '0 auto 20px' }} />
                    <h2>Payment Successful!</h2>
                    <p>Thank you for dining with us.</p>
                    <button className="confirm-btn" style={{ marginTop: '20px' }} onClick={() => {
                        onClearCart();
                        onClose();
                    }}>Close & New Order</button>
                </div>
            </div>
        );
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button className="close-btn" onClick={onClose}><X /></button>
                <div className="bill-header">
                    <h2>Bill Summary</h2>
                    <p>Table #4</p>
                </div>
                <div className="bill-body">
                    {cart.map((item, index) => (
                        <div key={index} className="bill-item">
                            <span>{item.name}</span>
                            <span>₹{item.price}</span>
                        </div>
                    ))}
                    {cart.length === 0 && <p style={{ textAlign: 'center', fontStyle: 'italic' }}>No items yet.</p>}
                </div>

                {cart.length > 0 && (
                    <>
                        <div className="bill-total">
                            <span>Subtotal</span>
                            <span>₹{subtotal}</span>
                        </div>
                        <div className="bill-item">
                            <span>Tax (5%)</span>
                            <span>₹{tax}</span>
                        </div>
                        <div className="bill-total" style={{ fontSize: '1.4rem' }}>
                            <span>Total</span>
                            <span>₹{total}</span>
                        </div>

                        <div style={{ marginTop: '20px', textAlign: 'center' }}>
                            <p style={{ marginBottom: '10px', fontWeight: 'bold' }}>Scan to Pay</p>

                            {/* Dynamic QR Code */}
                            <div style={{ background: 'white', padding: '10px', borderRadius: '10px', display: 'inline-block', marginBottom: '15px' }}>
                                <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`upi://pay?pa=restaurant@upi&pn=GourmetAI&am=${total}&cu=INR`)}`}
                                    alt="Payment QR Code"
                                    width={150}
                                    height={150}
                                />
                            </div>

                            <div className="payment-methods">
                                <button className="pay-btn upi" onClick={() => handlePayment('UPI')}>
                                    ✅ Confirm Payment (Simulated)
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
