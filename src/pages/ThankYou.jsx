import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";

const ThankYou = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      const data = searchParams.get("data");
      const pidx = searchParams.get("pidx");
      const status = searchParams.get("status");
      const purchase_order_id = searchParams.get("purchase_order_id");

      if (data || (pidx && status === "Completed")) {
        setIsVerifying(true);
        try {
          let orderId = "";
          let method = "";

          if (data) {
            // eSewa
            const decoded = JSON.parse(atob(data));
            orderId = decoded.transaction_uuid;
            method = "ESEWA";
          } else {
            // Khalti
            orderId = purchase_order_id;
            method = "KHALTI";
          }
          
          // 2. Update Backend
          await fetch(`http://localhost:5000/api/orders/update-payment`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              orderId: orderId, 
              status: "Paid",
              paymentMethod: method
            })
          });
          
          clearCart();
        } catch (err) {
          console.error("Verification failed", err);
        } finally {
          setIsVerifying(false);
        }
      }
    };
    verifyPayment();
  }, [searchParams, clearCart]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to-white flex items-center justify-center p-6">
      <div className="bg-white max-w-md w-full p-6 rounded-2xl shadow-xl text-center animate-pop">

        <div className="text-6xl mb-4">🎉</div>

        <h2 className="text-2xl font-bold mb-2">
          {isVerifying ? "Verifying Payment..." : "Thank You for Your Order!"}
        </h2>

        <p className="text-gray-600 mb-5">
          Your payment was successful and your food is on the way 🍔
        </p>

        <button
          onClick={() => navigate("/")}
          className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 transition"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default ThankYou;
