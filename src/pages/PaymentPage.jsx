import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const PaymentPage = () => {
  const [method, setMethod] = useState("cod");
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, clearCart } = useCart();
  const { user } = useAuth();
  
  const finalPrice = location.state?.finalPrice || 850;
  const discountApplied = location.state?.discountApplied || 0;
  const promoCodeUsed = location.state?.promoCodeUsed || null;
  const isDigital = method === "esewa" || method === "khalti";

  return (
    <div className="relative min-h-screen overflow-hidden">

      {/* 🔹 Blurred Homepage Background */}
      <div
        className="absolute inset-0 bg-cover bg-center blur-lg scale-110"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1600891964599-f61ba0e24092')",
        }}
      ></div>

      {/* 🔹 Dark Overlay */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* 🔹 Payment Card */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="bg-white/90 backdrop-blur-md w-full max-w-md rounded-2xl shadow-2xl p-6 animate-slideUp">

          <h2 className="text-2xl font-bold text-center mb-2">
            Secure Payment
          </h2>
          <p className="text-center text-gray-500 mb-5">
            Complete your order safely
          </p>

          {/* Amount */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-5">
            <p className="text-sm text-gray-500">Amount to Pay</p>
            <p className="text-2xl font-bold text-green-700">Rs. {finalPrice}</p>
            {promoCodeUsed && (
              <p className="text-xs text-green-600 mt-1">Includes {promoCodeUsed} discount</p>
            )}
          </div>

          {/* Payment Options */}
          <div className="space-y-3 mb-5">
            {[
              { id: "esewa", label: "eSewa", color: "text-green-600", bg: "bg-green-50", border: "border-green-500" },
              { id: "khalti", label: "Khalti", color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-500" },
              { id: "cod", label: "Cash on Delivery", color: "text-gray-800", bg: "bg-gray-50", border: "border-gray-500" }
            ].map((option) => (
              <div
                key={option.id}
                onClick={() => setMethod(option.id)}
                className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex justify-between items-center ${
                  method === option.id
                    ? `${option.border} ${option.bg} scale-105 shadow-md`
                    : "border-gray-100 bg-white hover:border-gray-200"
                }`}
              >
                <p className={`font-bold ${method === option.id ? option.color : "text-gray-600"}`}>
                  {option.label}
                </p>
                {method === option.id && <span className="text-xl">✅</span>}
              </div>
            ))}
          </div>

          {/* Info Text */}
          <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100 animate-fadeIn">
            {method === "esewa" && (
              <p className="text-sm text-gray-600">
                You will be redirected to the <span className="font-bold text-green-600">eSewa Test Environment</span> to complete your payment.
              </p>
            )}
            {method === "khalti" && (
              <div className="text-sm text-gray-600">
                <p>You will be redirected to the <span className="font-bold text-purple-600">Real Khalti Sandbox</span> (test-pay.khalti.com).</p>
                <div className="mt-2 bg-purple-50 p-3 rounded-lg text-xs space-y-1">
                  <p className="font-bold text-purple-700">🔑 Test Credentials:</p>
                  <p>Khalti ID: <span className="font-mono font-bold">9800000001</span></p>
                  <p>MPIN: <span className="font-mono font-bold">1111</span></p>
                  <p>OTP: <span className="font-mono font-bold">987654</span></p>
                </div>
              </div>
            )}
            {method === "cod" && (
              <p className="text-sm text-gray-600">
                Please have the exact change ready for the delivery personnel.
              </p>
            )}
          </div>

          <button
            disabled={isProcessing}
            onClick={async () => {
              setIsProcessing(true);
              
              try {
                // 1. Create Order in Database
                const res = await fetch("http://localhost:5000/api/orders", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    userId: user?._id || null,
                    customerName: user?.name || "Guest",
                    items: cartItems,
                    total: finalPrice,
                    discountApplied,
                    promoCodeUsed,
                    paymentMethod: method.toUpperCase(),
                    address: "123 Default Street", 
                    restaurantId: cartItems[0]?.restaurantId || null
                  })
                });

                if (res.ok) {
                  const orderData = await res.json();
                  
                  if (method === "esewa") {
                    // eSewa requires exact formatting
                    const formattedTotal = Math.round(finalPrice).toString();
                    const formattedUuid = `ORDER-${orderData._id.slice(-8)}-${Date.now().toString().slice(-4)}`;
                    
                    console.log("Initiating eSewa with:", { formattedTotal, formattedUuid });

                    // 2. Fetch eSewa Signature from Backend
                    const sigRes = await fetch("http://localhost:5000/api/orders/create-esewa-signature", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        total_amount: formattedTotal,
                        transaction_uuid: formattedUuid,
                        product_code: "EPAYTEST"
                      })
                    });
                    const sigData = await sigRes.json();
                    
                    if (!sigData.signature) {
                      alert("Failed to generate signature");
                      setIsProcessing(false);
                      return;
                    }

                    // 3. Create Hidden Form and Submit to eSewa UAT
                    const form = document.createElement("form");
                    form.setAttribute("method", "POST");
                    form.setAttribute("action", "https://rc-epay.esewa.com.np/api/epay/main/v2/form");

                    const baseUrl = window.location.origin;
                    
                    const fields = {
                      amount: formattedTotal,
                      tax_amount: "0",
                      total_amount: formattedTotal,
                      transaction_uuid: formattedUuid,
                      product_code: "EPAYTEST",
                      product_service_charge: "0",
                      product_delivery_charge: "0",
                      success_url: `${baseUrl}/thank-you`,
                      failure_url: `${baseUrl}/payment`,
                      signed_field_names: "total_amount,transaction_uuid,product_code",
                      signature: sigData.signature
                    };

                    for (const key in fields) {
                      const hiddenField = document.createElement("input");
                      hiddenField.setAttribute("type", "hidden");
                      hiddenField.setAttribute("name", key);
                      hiddenField.setAttribute("value", fields[key]);
                      form.appendChild(hiddenField);
                    }

                    document.body.appendChild(form);
                    form.submit();
                  } else if (method === "khalti") {
                    // Real Khalti Sandbox - https://docs.khalti.com/khalti-epayment/
                    const khaltiRes = await fetch("http://localhost:5000/api/orders/initiate-khalti", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        amount: finalPrice.toString(),
                        purchase_order_id: orderData._id,
                        purchase_order_name: "Order #" + orderData._id.slice(-6)
                      })
                    });
                    const khaltiData = await khaltiRes.json();
                    
                    if (khaltiData.payment_url) {
                      // Redirect to Khalti's real sandbox payment page (test-pay.khalti.com)
                      window.location.href = khaltiData.payment_url;
                    } else {
                      console.error("Khalti Error:", khaltiData);
                      alert("Khalti initiation failed. Check console for details.");
                      setIsProcessing(false);
                    }
                  } else {
                    clearCart();
                    navigate("/thank-you");
                  }
                } else {
                  const errorData = await res.json();
                  alert(`Order failed: ${errorData.error || "Unknown error"}`);
                  setIsProcessing(false);
                }
              } catch (err) {
                console.error("Payment Error:", err);
                alert("Connection error. Please try again.");
                setIsProcessing(false);
              }
            }}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all transform hover:scale-105 shadow-xl ${
              isProcessing ? "opacity-75 cursor-not-allowed" : ""
            } ${
              method === "esewa" ? "bg-green-600 hover:bg-green-700" :
              method === "khalti" ? "bg-purple-600 hover:bg-purple-700" :
              "bg-black hover:bg-gray-800"
            }`}
          >
            {isProcessing ? (isDigital ? "Redirecting to Sandbox..." : "Confirming Order...") : method === "cod" ? "Confirm Order" : `Pay with ${method.charAt(0).toUpperCase() + method.slice(1)}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
