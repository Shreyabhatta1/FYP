import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Cart from '../components/Cart';
import { useCart } from '../context/CartContext';

const Menu = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resRes = await fetch(`http://localhost:5000/api/restaurant`);
        const dataRes = await resRes.json();
        const foundRestaurant = dataRes.find(r => r._id === id);
        
        if (foundRestaurant) {
          setRestaurant(foundRestaurant);
          const resMenu = await fetch(`http://localhost:5000/api/restaurant/${id}/menu`);
          const dataMenu = await resMenu.json();
          // Map backend menu items to match frontend expectations (id -> _id)
          setMenu(dataMenu.map(item => ({ ...item, id: item._id, available: true })));
        } else {
          navigate('/');
        }
      } catch (err) {
        console.error("Fetch Error", err);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleAddToCart = (item) => {
    addToCart(item, restaurant.id, restaurant.name);
    setIsCartOpen(true);
  };

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Restaurant Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="w-full md:w-32 h-48 md:h-32 object-cover rounded-lg"
              onError={(e) => {
                e.target.style.display = 'none';
                const placeholder = e.target.nextElementSibling;
                if (placeholder) {
                  placeholder.style.display = 'flex';
                }
              }}
            />
            <div className="hidden w-full md:w-32 h-48 md:h-32 bg-gray-200 rounded-lg items-center justify-center" style={{ display: 'none' }}>
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{restaurant.name}</h1>
              <p className="text-gray-600 mb-2">{restaurant.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center">
                  <svg className="w-5 h-5 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  {restaurant.rating}
                </span>
                <span>{restaurant.deliveryTime}</span>
                <span>₹{restaurant.priceRange} NPR</span>
                <span>{restaurant.category}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Menu</h2>
            <div className="space-y-4">
              {menu.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-lg p-8 text-center border border-gray-200">
                  <p className="text-gray-500">No menu items available.</p>
                </div>
              ) : (
                menu.map(item => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all border border-gray-200"
                  >
                    <div className="flex gap-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-24 h-24 object-cover rounded-xl flex-shrink-0"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                      <div className="hidden w-24 h-24 bg-gray-200 rounded-xl flex-shrink-0 items-center justify-center" style={{ display: 'none' }}>
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">{item.name}</h3>
                            <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-black">₹{item.price.toLocaleString('en-NP')} NPR</p>
                            {!item.available && (
                              <span className="inline-block mt-1 px-2 py-1 bg-gray-200 text-gray-600 text-xs font-semibold rounded-lg">
                                Unavailable
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleAddToCart(item)}
                          disabled={!item.available}
                          className={`mt-3 px-6 py-2 rounded-xl font-semibold transition-all ${
                            item.available
                              ? 'bg-black text-white hover:bg-gray-800 shadow-lg hover:shadow-xl'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {item.available ? 'Add to Cart' : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Menu;

