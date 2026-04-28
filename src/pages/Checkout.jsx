import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, getTotalPrice } = useCart();
  const totalPrice = getTotalPrice();
  const [promoCode, setPromoCode] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [promoMsg, setPromoMsg] = useState({ text: "", type: "" });

  const handleApplyPromo = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/orders/apply-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode })
      });
      const data = await res.json();
      if (res.ok) {
        setDiscountPercentage(data.discountPercentage);
        setPromoMsg({ text: `Promo applied! ${data.discountPercentage}% off.`, type: "success" });
      } else {
        setDiscountPercentage(0);
        setPromoMsg({ text: data.message || "Invalid promo code", type: "error" });
      }
    } catch (err) {
      setPromoMsg({ text: "Error applying promo", type: "error" });
    }
  };

  const discountAmount = (totalPrice * discountPercentage) / 100;
  const finalPrice = totalPrice - discountAmount;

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
      <div className="absolute inset-0 bg-black/40"></div>

      {/* 🔹 Checkout Card */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="bg-white/90 backdrop-blur-md w-full max-w-md rounded-2xl shadow-2xl p-6 animate-fadeIn">

          <h2 className="text-2xl font-bold mb-4 text-center">
            Checkout
          </h2>

          {/* Items */}
          <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
            {cartItems?.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span>Rs. {item.price}</span>
              </div>
            ))}
          </div>

          <hr className="my-3" />

          {/* Promo Code Input */}
          <div className="mb-4">
            <div className="flex space-x-2">
              <input 
                type="text" 
                value={promoCode} 
                onChange={(e) => setPromoCode(e.target.value)} 
                placeholder="Promo Code (e.g. WELCOME10)" 
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-black uppercase"
              />
              <button 
                onClick={handleApplyPromo}
                className="bg-black text-white px-4 py-2 rounded-lg text-sm font-bold"
              >
                Apply
              </button>
            </div>
            {promoMsg.text && (
              <p className={`text-xs mt-1 font-semibold ${promoMsg.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                {promoMsg.text}
              </p>
            )}
          </div>

          <div className="flex flex-col space-y-2 font-semibold mb-6">
            <div className="flex justify-between text-gray-500 text-sm">
              <span>Subtotal</span>
              <span>Rs. {totalPrice || 850}</span>
            </div>
            {discountPercentage > 0 && (
              <div className="flex justify-between text-green-600 text-sm">
                <span>Discount ({discountPercentage}%)</span>
                <span>- Rs. {discountAmount}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold border-t pt-2 mt-2">
              <span>Final Total</span>
              <span>Rs. {finalPrice || 850}</span>
            </div>
          </div>

          <button
            onClick={() => navigate("/payment", { state: { finalPrice: finalPrice || 850, discountApplied: discountAmount || 0, promoCodeUsed: discountPercentage > 0 ? promoCode : null } })}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition transform hover:scale-105"
          >
            Proceed to Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
