import React from 'react';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { orderService } from '../services/orderService';

interface PayPalButtonsUIProps {
  /** The total amount for the transaction, dynamically received from checkout state */
  totalAmount: number;
  /** PayPal Client ID from developer dashboard */
  clientId?: string;
  /** Callback on successful payment and backend order completion */
  onSuccess?: (data: { paypalDetails: any; backendResponse: any }) => void;
  /** Callback on error during payment process or backend update */
  onError?: (error: any) => void;
  /** Callback on payment cancellation */
  onCancel?: (data: any) => void;
}

/**
 * PayPalButtonsUI Component
 * 
 * A comprehensive React component that integrates PayPal Smart Buttons.
 * It manages the lifecycle of a PayPal transaction:
 * 1. Initializes the PayPal SDK via PayPalScriptProvider.
 * 2. Creates a PayPal order with the dynamic total amount.
 * 3. Captures the payment upon user approval.
 * 4. Triggers the backend service to finalize the order in the local database.
 * 
 * @module PayPal Payment Integration
 * @feature PayPal Smart Buttons UI
 */
const PayPalButtonsUI: React.FC<PayPalButtonsUIProps> = ({
  totalAmount,
  clientId = "test", // Default to 'test' for sandbox development
  onSuccess,
  onError,
  onCancel
}) => {
  const [paymentStatus, setPaymentStatus] = React.useState<'idle' | 'processing' | 'success' | 'error'>('idle');

  /**
   * Initializes the PayPal order with the dynamic total amount.
   * This is called when the user clicks the PayPal button.
   */
  const handleCreateOrder = React.useCallback((_data: any, actions: any) => {
    console.log("Creating PayPal order for amount:", totalAmount);
    return actions.order.create({
      purchase_units: [
        {
          description: "E-Commerce Purchase",
          amount: {
            currency_code: "USD",
            value: totalAmount.toFixed(2),
          },
        },
      ],
    });
  }, [totalAmount]);

  /**
   * Handles the user approval of the transaction.
   * Captures the funds and then notifies the backend to complete the order.
   */
  const handleOnApprove = React.useCallback(async (_data: any, actions: any) => {
    setPaymentStatus('processing');
    try {
      // 1. Capture the payment from PayPal
      const details = await actions.order.capture();
      console.log("PayPal payment captured successfully:", details);

      // 2. Trigger the backend authorization/completion service
      // This step finalizes the order in our PostgreSQL database via ASP.NET API
      const backendResponse = await orderService.finalizePayment(details.id);
      console.log("Backend order completion successful:", backendResponse);

      setPaymentStatus('success');

      // 3. Notify parent component of success
      if (onSuccess) {
        onSuccess({ paypalDetails: details, backendResponse });
      }
    } catch (err) {
      console.error("Error during PayPal approval or backend completion:", err);
      setPaymentStatus('error');
      if (onError) {
        onError(err);
      }
    }
  }, [onSuccess, onError]);

  /**
   * Handles errors from the PayPal SDK or Buttons component.
   */
  const handleOnError = React.useCallback((err: any) => {
    console.error("PayPal Smart Buttons Error:", err);
    setPaymentStatus('error');
    if (onError) {
      onError(err);
    }
  }, [onError]);

  /**
   * Handles transaction cancellation by the user.
   */
  const handleOnCancel = React.useCallback((data: any) => {
    console.log("PayPal transaction cancelled by user:", data);
    setPaymentStatus('idle');
    if (onCancel) {
      onCancel(data);
    }
  }, [onCancel]);

  return (
    <div className="paypal-button-container" style={{ minHeight: "150px", width: "100%" }}>
      {paymentStatus === 'processing' && <div className="payment-loader">Processing Transaction...</div>}
      
      <PayPalScriptProvider 
        options={{ 
          clientId: clientId,
          currency: "USD",
          intent: "capture"
        }}
      >
        <PayPalButtons
          style={{ 
            layout: "vertical",
            color: "gold",
            shape: "rect",
            label: "paypal"
          }}
          disabled={totalAmount <= 0 || paymentStatus === 'processing'}
          createOrder={handleCreateOrder}
          onApprove={handleOnApprove}
          onCancel={handleOnCancel}
          onError={handleOnError}
        />
      </PayPalScriptProvider>
    </div>
  );
};

export default PayPalButtonsUI;
