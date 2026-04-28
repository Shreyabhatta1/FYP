import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

const GatewaySim = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const { orderId, amount, method } = location.state || {};

  const [step, setStep] = useState('login'); // login, otp, confirm, processing
  const [formData, setFormData] = useState({ id: '', password: '', otp: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) {
      navigate("/");
    }
  }, [orderId, navigate]);

  const brandColor = method === 'esewa' ? 'bg-[#41a124]' : 'bg-[#5d2e8e]';
  const brandHover = method === 'esewa' ? 'hover:bg-[#35821d]' : 'hover:bg-[#4a2471]';
  const logo = method === 'esewa' 
    ? "https://esewa.com.np/common/images/esewa_logo.png" 
    : "https://web.khalti.com/static/img/logo1.png";

  const handleLogin = (e) => {
    e.preventDefault();
    if (formData.id && formData.password) {
      setStep('otp');
    } else {
      setError('Please enter both ID and Password');
    }
  };

  const handleOTP = (e) => {
    e.preventDefault();
    if (formData.otp === '123456') {
      setStep('confirm');
    } else {
      setError('Invalid OTP. Use 123456 for testing.');
    }
  };

  const finalizePayment = async (success) => {
    if (!success) {
        navigate("/payment", { state: { error: true } });
        return;
    }

    setStep('processing');
    
    try {
      const res = await fetch(`http://localhost:5000/api/orders/update-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          orderId, 
          status: success ? "Paid" : "Failed",
          paymentMethod: method.toUpperCase()
        })
      });

      if (res.ok) {
        clearCart();
        setTimeout(() => {
          navigate("/thank-you");
        }, 2000);
      }
    } catch (err) {
      setError("Payment Update Error. Connection failed.");
      setStep('confirm');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans">
      
      {/* Sandbox Brand Header */}
      <div className="mb-8 text-center">
        <img src={logo} alt={method} className="h-16 mx-auto mb-2 object-contain" />
        <h2 className="text-xl font-bold text-gray-600 uppercase tracking-widest">{method} Sandbox</h2>
        <div className="bg-yellow-100 text-yellow-800 text-[10px] font-bold px-2 py-1 rounded inline-block mt-2">
           DEVELOPER TEST MODE
        </div>
      </div>

      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transition-all duration-500">
        
        {/* Step Indicator */}
        <div className="flex h-1 bg-gray-100">
            <div className={`${brandColor} transition-all duration-500`} style={{ width: step === 'login' ? '25%' : step === 'otp' ? '50%' : step === 'confirm' ? '75%' : '100%' }}></div>
        </div>

        <div className="p-8">
          {error && (
            <div className="bg-red-50 text-red-500 p-3 rounded-xl text-xs font-bold mb-4 animate-shake">
               ⚠️ {error}
            </div>
          )}

          {step === 'login' && (
            <form onSubmit={handleLogin} className="space-y-6 animate-fadeIn">
              <h3 className="text-2xl font-bold text-gray-900">Login to your Account</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">{method} ID (Mobile or Email)</label>
                  <input 
                    type="text" 
                    required
                    value={formData.id}
                    onChange={(e) => setFormData({...formData, id: e.target.value})}
                    placeholder="98XXXXXXXX / email@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-gray-900 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Password</label>
                  <input 
                    type="password" 
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-gray-900 transition-all"
                  />
                </div>
              </div>
              <button 
                type="submit"
                className={`w-full py-4 ${brandColor} ${brandHover} text-white font-bold rounded-xl shadow-lg transition-all transform active:scale-95`}
              >
                Login
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleOTP} className="space-y-6 animate-fadeIn">
              <h3 className="text-2xl font-bold text-gray-900">Verify Identity</h3>
              <p className="text-sm text-gray-500">A 6-digit OTP has been sent to your registered device.</p>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Verification Code</label>
                <input 
                  type="text" 
                  required
                  maxLength="6"
                  value={formData.otp}
                  onChange={(e) => setFormData({...formData, otp: e.target.value})}
                  placeholder="XXXXXX"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-gray-900 text-center text-2xl tracking-[1rem] font-bold"
                />
                <p className="text-[10px] text-gray-400 mt-2 italic text-center">Tip: Use 123456 for Sandbox Testing</p>
              </div>
              <button 
                type="submit"
                className={`w-full py-4 ${brandColor} ${brandHover} text-white font-bold rounded-xl shadow-lg transition-all`}
              >
                Verify & Continue
              </button>
            </form>
          )}

          {step === 'confirm' && (
            <div className="space-y-6 animate-fadeIn">
              <h3 className="text-2xl font-bold text-gray-900">Confirm Payment</h3>
              
              <div className="bg-gray-50 p-6 rounded-2xl space-y-4 border border-gray-100">
                <div className="flex justify-between items-center">
                    <span className="text-gray-500 text-sm">Merchant</span>
                    <span className="font-bold text-gray-900 text-sm">FoodPrep FYP</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-500 text-sm">Amount</span>
                    <span className="font-bold text-gray-900 text-sm">NPR {amount}</span>
                </div>
                <div className="pt-4 border-t flex justify-between items-center">
                    <span className="font-bold text-gray-900">Total Payable</span>
                    <span className="text-2xl font-black text-gray-900">NPR {amount}</span>
                </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => finalizePayment(true)}
                  className={`w-full py-4 ${brandColor} ${brandHover} text-white font-bold rounded-xl shadow-lg transition-all transform hover:scale-[1.02] active:scale-95`}
                >
                  Pay NPR {amount}
                </button>
                <button 
                  onClick={() => finalizePayment(false)}
                  className="w-full py-4 text-gray-400 font-bold hover:text-red-500 transition-all"
                >
                  Cancel Transaction
                </button>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="text-center py-10 animate-pulse">
              <div className={`animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 ${method === 'esewa' ? 'border-[#41a124]' : 'border-[#5d2e8e]'} mx-auto mb-6`}></div>
              <h3 className="text-xl font-bold text-gray-900">Processing Payment</h3>
              <p className="text-gray-500 text-sm mt-2">Securely communicating with {method} servers...</p>
            </div>
          )}
        </div>

        <div className="bg-gray-50 p-4 text-center border-t border-gray-100 flex items-center justify-center space-x-2">
          <span className="text-lg">🔒</span>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
            SSL Secured • Payment Gateway v2.0
          </p>
        </div>
      </div>
      
      <p className="mt-8 text-gray-400 text-xs">
        © 2026 {method.charAt(0).toUpperCase() + method.slice(1)} Ltd. All Rights Reserved.
      </p>
    </div>
  );
};

export default GatewaySim;
