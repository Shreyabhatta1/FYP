import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const MyOrders = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratingModal, setRatingModal] = useState({ show: false, order: null });
  const [userRating, setUserRating] = useState(5);
  const [userReview, setUserReview] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/orders/my-orders", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitRating = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/ratings", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({
          restaurantId: ratingModal.order.restaurantId,
          orderId: ratingModal.order._id,
          rating: userRating,
          review: userReview
        })
      });
      if (res.ok) {
        alert("Thank you for your rating!");
        setRatingModal({ show: false, order: null });
        fetchOrders();
      }
    } catch (err) {
      alert("Failed to submit rating");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Orders...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6 pt-24">
        <h1 className="text-3xl font-black text-gray-900 mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
            <p className="text-gray-500">You haven't placed any orders yet.</p>
            <button onClick={() => navigate("/")} className="mt-4 bg-black text-white px-6 py-2 rounded-xl">Order Now</button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fadeIn">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        ['Completed', 'Delivered'].includes(order.status) ? 'bg-green-100 text-green-700' : 
                        order.status === 'Paid' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {order.status}
                      </span>
                      <span className="text-xs text-gray-400">#{order._id.slice(-6).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="font-bold text-xl text-gray-900">
                      {order.items.map(i => i.name).join(", ")}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Total: <span className="font-bold text-black text-lg">Rs. {order.total}</span></p>
                  </div>

                  <div className="mt-4 md:mt-0 flex gap-2 w-full md:w-auto">
                    <button 
                      onClick={() => window.open(`http://localhost:5000/api/reports/invoice/${order._id}`, '_blank')}
                      className="flex-1 md:flex-none px-4 py-3 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-100 transition"
                    >
                      📄 Invoice
                    </button>
                    {['Pending', 'Paid', 'Preparing', 'Out for Delivery'].includes(order.status) && (
                      <button 
                        onClick={() => navigate(`/track-order/${order._id}`)}
                        className="flex-1 md:flex-none px-4 py-3 bg-black text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition shadow-lg"
                      >
                        📍 Track Live
                      </button>
                    )}
                    {['Completed', 'Delivered'].includes(order.status) && (
                      <button 
                        onClick={() => setRatingModal({ show: true, order })}
                        className="flex-1 md:flex-none px-4 py-3 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 transition shadow-lg"
                      >
                        ⭐ Rate Food
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Tracker for Ongoing Orders */}
                {!['Completed', 'Delivered', 'Cancelled'].includes(order.status) && (
                  <div className="mt-6 pt-6 border-t border-gray-50">
                    <div className="relative flex justify-between">
                      <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 z-0"></div>
                      <div 
                        className="absolute top-1/2 left-0 h-1 bg-orange-500 -translate-y-1/2 z-0 transition-all duration-1000"
                        style={{ 
                          width: order.status === 'Pending' ? '0%' : 
                                 order.status === 'Paid' ? '25%' :
                                 order.status === 'Preparing' ? '50%' :
                                 order.status === 'Out for Delivery' ? '75%' : '100%'
                        }}
                      ></div>
                      
                      {['Ordered', 'Paid', 'Cooking', 'On the Way'].map((step, i) => {
                        const active = (
                          (i === 0) ||
                          (i === 1 && ['Paid', 'Preparing', 'Out for Delivery'].includes(order.status)) ||
                          (i === 2 && ['Preparing', 'Out for Delivery'].includes(order.status)) ||
                          (i === 3 && order.status === 'Out for Delivery')
                        );
                        return (
                          <div key={step} className="relative z-10 flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${active ? 'bg-orange-500 text-white scale-110 shadow-md' : 'bg-white border-2 border-gray-100 text-gray-300'}`}>
                              {active ? '✓' : i + 1}
                            </div>
                            <span className={`text-[10px] mt-2 font-bold uppercase tracking-tighter ${active ? 'text-orange-600' : 'text-gray-300'}`}>{step}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rating Modal */}
      {ratingModal.show && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-pop">
            <h2 className="text-2xl font-black mb-2 text-gray-900 text-center">Rate Your Meal</h2>
            <p className="text-center text-gray-500 text-sm mb-6">How was the food from this order?</p>
            
            <div className="flex justify-center gap-2 mb-8">
              {[1, 2, 3, 4, 5].map(star => (
                <button 
                  key={star} 
                  onClick={() => setUserRating(star)}
                  className={`text-4xl transition-all ${star <= userRating ? 'grayscale-0 scale-110' : 'grayscale opacity-30'}`}
                >
                  ⭐
                </button>
              ))}
            </div>

            <textarea 
              className="w-full border border-gray-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-black outline-none mb-6 h-32"
              placeholder="Tell us what you liked (or didn't)..."
              value={userReview}
              onChange={(e) => setUserReview(e.target.value)}
            />

            <div className="flex gap-3">
              <button 
                onClick={() => setRatingModal({ show: false, order: null })}
                className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl"
              >
                Cancel
              </button>
              <button 
                onClick={submitRating}
                className="flex-1 py-3 bg-black text-white font-bold rounded-xl"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
