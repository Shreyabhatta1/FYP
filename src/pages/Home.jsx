import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRating, setSelectedRating] = useState('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'bot', text: 'Hello! I am your AI Food Assistant. How can I help you today?' }
  ]);
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [aiMessage, setAiMessage] = useState('Based on top-rated dishes and user sentiment');

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resAI = await fetch('http://localhost:5000/api/ai/recommendations', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const dataAI = await resAI.json();
        setRecommendations(dataAI.items || []);
        if (dataAI.message) setAiMessage(dataAI.message);

        const resRes = await fetch('http://localhost:5000/api/restaurant');
        const dataRes = await resRes.json();
        setRestaurants(Array.isArray(dataRes) ? dataRes : []);
      } catch (err) {
        console.error("Fetch Error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const categories = ['All', ...new Set(restaurants.map(r => r.category))];
  const ratings = ['All', '4.5+', '4.0+', '3.5+'];
  const priceRanges = [
    { label: 'All', value: 'All' },
    { label: 'Under NPR 500', value: '0-500' },
    { label: 'NPR 500 - NPR 1000', value: '500-1000' },
    { label: 'Above NPR 1000', value: '1000-5000' }
  ];

  const filteredRestaurants = restaurants.filter(restaurant => {
    const searchMatch = restaurant.name.toLowerCase().includes(searchQuery.toLowerCase());
    const categoryMatch = selectedCategory === 'All' || restaurant.category === selectedCategory;
    const ratingMatch = selectedRating === 'All' ||
      (selectedRating === '4.5+' && restaurant.rating >= 4.5) ||
      (selectedRating === '4.0+' && restaurant.rating >= 4.0) ||
      (selectedRating === '3.5+' && restaurant.rating >= 3.5);
    const priceMatch = selectedPriceRange === 'All' || restaurant.priceRange === selectedPriceRange;

    return searchMatch && categoryMatch && ratingMatch && priceMatch;
  });

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedRating, selectedPriceRange]);

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRestaurants = filteredRestaurants.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredRestaurants.length / itemsPerPage);

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = { role: 'user', text: chatMessage };
    setChatHistory(prev => [...prev, userMsg]);
    setChatMessage('');

    try {
      const res = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: chatMessage })
      });
      const data = await res.json();
      setChatHistory(prev => [...prev, { role: 'bot', text: data.reply }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'bot', text: "Sorry, I'm having trouble connecting right now." }]);
    }
  };

  const getStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <span key={i} className={`text-xs ${i < fullStars ? 'text-black' : 'text-gray-300'}`}>★</span>
        ))}
        <span className="ml-1 text-gray-500 text-xs font-bold">{rating || 0}</span>
      </div>
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />

      {/* Hero Section */}
      <div className="relative text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url("https://archello.s3.eu-central-1.amazonaws.com/images/2021/02/04/da-bureau-must-restaurant-restaurants-archello.1612416651.7518.jpg")`
          }}
        >
          <div className="absolute inset-0 bg-black/70"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 animate-fadeIn">
              {getGreeting()}, {user?.name?.split(' ')[0] || 'Guest'}!
            </h1>
            <p className="text-xl text-gray-300 mb-8 animate-slideUp">Delicious food delivered to your doorstep</p>

            {/* Search Bar in Hero */}
            <div className="max-w-2xl mx-auto mt-8 animate-slideUp" style={{ animationDelay: '0.2s' }}>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-gray-400 text-xl">🔍</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for restaurants..."
                  className="w-full py-4 pl-12 pr-4 rounded-full text-black outline-none focus:ring-4 focus:ring-white/50 shadow-2xl transition-all font-medium"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* AI Recommendations Section */}
        {recommendations.length > 0 && !searchQuery && selectedCategory === 'All' && (
          <div className="mb-12 animate-fadeIn">
            <div className="flex items-center space-x-3 mb-6">
              <span className="text-3xl">✨</span>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">AI Personal Recommendations</h2>
                <p className="text-sm text-gray-500">{aiMessage}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recommendations.map((item) => (
                <div key={item._id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 group hover:shadow-xl transition-all cursor-pointer overflow-hidden relative">
                  <div className="absolute top-2 right-2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded-full z-10">
                    TOP AI PICK
                  </div>
                  <div className="h-32 overflow-hidden rounded-xl mb-3">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-all" />
                  </div>
                  <h3 className="font-bold text-sm text-gray-900 truncate">{item.name}</h3>
                  <p className="text-xs text-gray-500 mb-2">NPR {item.price}</p>
                  {getStars(item.ratings?.[0]?.value || 5)}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters and Restaurant Grid */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-12 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-lg">🎛️</span>
              <h3 className="text-lg font-semibold text-gray-800">Quick Filters</h3>
            </div>
            {(selectedCategory !== 'All' || selectedRating !== 'All' || selectedPriceRange !== 'All') && (
              <button onClick={() => { setSelectedCategory('All'); setSelectedRating('All'); setSelectedPriceRange('All'); }} className="text-sm text-red-500 font-bold hover:underline">
                Clear Filters
              </button>
            )}
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Categories</label>
              <div className="flex flex-wrap gap-2">
                {categories.map(c => (
                  <button
                    key={c}
                    onClick={() => setSelectedCategory(c)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${selectedCategory === c ? 'bg-black text-white shadow-lg' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Rating</label>
              <div className="flex flex-wrap gap-2">
                {ratings.map(r => (
                  <button
                    key={r}
                    onClick={() => setSelectedRating(r)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${selectedRating === r ? 'bg-black text-white shadow-lg' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Popular Restaurants'}
            <span className="text-gray-400 text-lg ml-2">({filteredRestaurants.length})</span>
          </h2>

          {filteredRestaurants.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
              <span className="text-4xl mb-4 block">🍽️</span>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No restaurants found</h3>
              <p className="text-gray-500">Try adjusting your filters or search query.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {currentRestaurants.map(restaurant => (
                  <div
                    key={restaurant._id}
                    onClick={() => navigate(`/menu/${restaurant._id}`)}
                    className="bg-white rounded-3xl shadow-sm overflow-hidden cursor-pointer hover:shadow-2xl transition-all duration-300 border border-gray-100 group"
                  >
                    <div className="h-48 overflow-hidden relative">
                      <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500" />
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-black shadow-lg">
                        {restaurant.rating} ★
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{restaurant.name}</h3>
                      <p className="text-sm text-gray-500 mb-4">{restaurant.category}</p>
                      <div className="flex justify-between items-center text-xs font-bold text-gray-400">
                        <span className="flex items-center"><span className="mr-1 text-lg">🚲</span> {restaurant.deliveryTime}</span>
                        <span className="flex items-center font-black text-black">NPR {restaurant.avgPrice} for two</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 mt-8">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-xl border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    ←
                  </button>

                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-10 h-10 rounded-xl font-bold transition-all ${currentPage === i + 1 ? 'bg-black text-white shadow-lg' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-xl border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* AI Floating Chatbot */}
      <div className="fixed bottom-8 right-8 z-50">
        {!showChatbot ? (
          <button
            onClick={() => setShowChatbot(true)}
            className="w-16 h-16 bg-black text-white rounded-full shadow-2xl flex items-center justify-center text-3xl hover:scale-110 active:scale-95 transition-all animate-bounce"
          >
            🤖
          </button>
        ) : (
          <div className="w-80 h-96 bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-fadeIn">
            <header className="bg-black text-white p-4 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🤖</span>
                <span className="font-bold text-sm">FoodPrep Assistant</span>
              </div>
              <button onClick={() => setShowChatbot(false)} className="text-white hover:text-gray-300">✕</button>
            </header>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div 
                    className={`max-w-[80%] p-3 rounded-2xl text-xs font-medium shadow-sm ${msg.role === 'user' ? 'bg-black text-white' : 'bg-white text-gray-800 border border-gray-100'}`}
                    dangerouslySetInnerHTML={{
                      __html: msg.text
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\*(.*?)\*/g, '<em>$1</em>')
                        .replace(/\n/g, '<br />')
                    }}
                  />
                </div>
              ))}
            </div>

            <form onSubmit={handleChatSubmit} className="p-3 bg-white border-t border-gray-100 flex space-x-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Ask me about food..."
                className="flex-1 bg-gray-100 rounded-xl px-4 py-2 text-xs outline-none focus:ring-1 focus:ring-black"
              />
              <button type="submit" className="bg-black text-white p-2 rounded-xl text-xs font-bold px-4">Send</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
