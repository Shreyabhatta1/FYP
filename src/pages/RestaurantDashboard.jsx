import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const RestaurantDashboard = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const [menuItems, setMenuItems] = useState([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [newMenuItem, setNewMenuItem] = useState({ name: '', price: '', description: '', category: 'Main Course', image: '' });
  const [uploading, setUploading] = useState(false);

  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/orders/restaurant-stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) { console.error(err); }
    };
    if (activeTab === 'analytics') fetchStats();
  }, [token, activeTab]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resOrders = await fetch('http://localhost:5000/api/restaurant/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const ordersData = await resOrders.json();
        setOrders(ordersData);

        // Fetch the restaurant first to get its ID
        const resProfile = await fetch('http://localhost:5000/api/auth/profile', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const profileData = await resProfile.json();
        
        // Find restaurant by owner ID
        const resAll = await fetch('http://localhost:5000/api/restaurant');
        const allRes = await resAll.json();
        const myRes = allRes.find(r => r.owner === profileData._id);
        
        if (myRes) {
          const resMenu = await fetch(`http://localhost:5000/api/restaurant/${myRes._id}/menu`);
          const menuData = await resMenu.json();
          setMenuItems(menuData);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        setNewMenuItem({ ...newMenuItem, image: data.imageUrl });
      } else {
        alert(data.message || "Upload failed");
      }
    } catch (err) {
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleAddMenu = async (e) => {
    e.preventDefault();
    try {
      // Get my restaurant ID again (or store it in state)
      const resProfile = await fetch('http://localhost:5000/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const profileData = await resProfile.json();
      const resAll = await fetch('http://localhost:5000/api/restaurant');
      const allRes = await resAll.json();
      const myRes = allRes.find(r => r.owner === profileData._id);

      const res = await fetch(`http://localhost:5000/api/admin/menu`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ ...newMenuItem, restaurant: myRes._id })
      });
      if (res.ok) {
        const addedItem = await res.json();
        setMenuItems([...menuItems, addedItem]);
        setShowAddMenu(false);
        setNewMenuItem({ name: '', price: '', description: '', category: 'Main Course', image: '' });
      }
    } catch (err) {
      alert("Failed to add menu item");
    }
  };

  const handleDeleteMenu = async (id) => {
    if (window.confirm("Delete this item?")) {
      try {
        const res = await fetch(`http://localhost:5000/api/admin/menu/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          setMenuItems(menuItems.filter(m => m._id !== id));
        }
      } catch (err) {
        alert("Failed to delete menu item");
      }
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/restaurant/orders/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setOrders(orders.map(o => o._id === id ? { ...o, status } : o));
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row gap-8">
          
          <aside className="w-full md:w-64 space-y-2">
            <button 
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'orders' ? 'bg-black text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
            >
              📦 Active Orders
            </button>
            <button 
              onClick={() => setActiveTab('menu')}
              className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'menu' ? 'bg-black text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
            >
              🍽️ Menu Management
            </button>
            <button 
              onClick={() => setActiveTab('analytics')}
              className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'analytics' ? 'bg-black text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
            >
              📊 Performance Analytics
            </button>
          </aside>

          <main className="flex-1">
            {activeTab === 'orders' && (
              <div className="space-y-6 animate-fadeIn">
                <header className="flex justify-between items-center">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">Active Orders</h1>
                    <p className="text-gray-500">Manage incoming orders and delivery status.</p>
                  </div>
                </header>

                <div className="grid gap-4">
                  {orders.map((order) => (
                    <div key={order._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center hover:shadow-md transition-all">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-bold text-gray-900">#{order._id}</span>
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                            order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            order.status === 'preparing' ? 'bg-blue-100 text-blue-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">{order.customerName}</h3>
                        <p className="text-sm text-gray-500">{order.items}</p>
                        
                        {/* Delivery Assignment Info */}
                        <div className="mt-3">
                          {order.assignmentStatus === 'searching' && (
                            <div className="flex items-center text-xs font-semibold text-blue-600 animate-pulse">
                              <span className="mr-2">🔍</span> Searching for Driver...
                            </div>
                          )}
                          {order.assignmentStatus === 'assigned' && order.deliveryPerson && (
                            <div className="flex items-center text-xs font-semibold text-green-600">
                              <span className="mr-2">🚴</span> Driver: {order.deliveryPerson.name} ({order.deliveryPerson.phone})
                            </div>
                          )}
                          {order.assignmentStatus === 'none' && (
                            <div className="flex items-center text-xs font-semibold text-red-600">
                              <span className="mr-2">⚠️</span> No drivers available. Admin notified.
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="mt-4 md:mt-0 flex items-center space-x-6">
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Total</p>
                          <p className="text-lg font-bold text-gray-900">{order.total}</p>
                        </div>
                        <div className="flex space-x-2">
                          {order.status === 'pending' && (
                            <button 
                              onClick={() => updateStatus(order._id, 'preparing')}
                              className="bg-black text-white px-4 py-2 rounded-xl text-sm font-bold"
                            >
                              Accept
                            </button>
                          )}
                          {order.status === 'preparing' && (
                            <button 
                              onClick={() => updateStatus(order._id, 'ready')}
                              className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold"
                            >
                              Ready
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-100">
                      <p className="text-gray-400">No active orders found.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {activeTab === 'menu' && (
              <div className="space-y-6 animate-fadeIn">
                <header className="flex justify-between items-center">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">Menu Management</h1>
                    <p className="text-gray-500">Add or remove items from your menu.</p>
                  </div>
                  <button 
                    onClick={() => setShowAddMenu(!showAddMenu)}
                    className="bg-black text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-gray-800 transition-all"
                  >
                    {showAddMenu ? 'Cancel' : '+ Add New Item'}
                  </button>
                </header>

                {showAddMenu && (
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <form onSubmit={handleAddMenu} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Item Name</label>
                        <input 
                          type="text" 
                          required
                          value={newMenuItem.name}
                          onChange={(e) => setNewMenuItem({...newMenuItem, name: e.target.value})}
                          className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Price (NPR)</label>
                        <input 
                          type="number" 
                          required
                          value={newMenuItem.price}
                          onChange={(e) => setNewMenuItem({...newMenuItem, price: e.target.value})}
                          className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Category</label>
                        <select 
                          required
                          value={newMenuItem.category}
                          onChange={(e) => setNewMenuItem({...newMenuItem, category: e.target.value})}
                          className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-black"
                        >
                          <option value="Main Course">Main Course</option>
                          <option value="Appetizer">Appetizer</option>
                          <option value="Dessert">Dessert</option>
                          <option value="Beverage">Beverage</option>
                          <option value="Indian">Indian</option>
                          <option value="Chinese">Chinese</option>
                          <option value="Fast Food">Fast Food</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Item Image</label>
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800"
                        />
                        {uploading && <p className="text-xs text-gray-500 mt-1">Uploading...</p>}
                        {newMenuItem.image && (
                          <div className="mt-2 h-20 w-20 rounded-lg overflow-hidden border">
                            <img src={newMenuItem.image} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Description</label>
                        <textarea 
                          required
                          value={newMenuItem.description}
                          onChange={(e) => setNewMenuItem({...newMenuItem, description: e.target.value})}
                          className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-black"
                          rows="2"
                        ></textarea>
                      </div>
                      <button 
                        type="submit" 
                        disabled={uploading}
                        className={`md:col-span-2 bg-black text-white py-3 rounded-xl font-bold ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {uploading ? 'Uploading Image...' : 'Save Item'}
                      </button>
                    </form>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {menuItems.map((item) => (
                    <div key={item._id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="h-40 bg-gray-100 rounded-xl mb-4 overflow-hidden">
                          <img src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <h3 className="font-bold text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>
                      </div>
                      <div className="mt-4 flex justify-between items-center">
                        <span className="font-bold text-black">NPR {item.price}</span>
                        <button 
                          onClick={() => handleDeleteMenu(item._id)}
                          className="text-red-500 text-sm font-bold hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'analytics' && stats && (
              <div className="space-y-8 animate-fadeIn">
                <header>
                  <h1 className="text-3xl font-bold text-gray-900">Performance Analytics</h1>
                  <p className="text-gray-500">Track your revenue and top selling items.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Total Revenue</p>
                    <p className="text-3xl font-black text-black">Rs. {stats.totalEarnings?.toFixed(2)}</p>
                    <p className="text-xs text-gray-500 mt-2">After 15% platform fee</p>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Total Orders</p>
                    <p className="text-3xl font-black text-black">{stats.totalOrders}</p>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Avg. Order Value</p>
                    <p className="text-3xl font-black text-black">Rs. {(stats.totalEarnings / (stats.totalOrders || 1)).toFixed(2)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-6">Top Selling Items</h3>
                    <div className="space-y-4">
                      {stats.topItems?.map((item, i) => (
                        <div key={i} className="flex justify-between items-center">
                          <span className="font-medium text-gray-600">{item.name}</span>
                          <span className="bg-gray-100 px-3 py-1 rounded-full text-xs font-bold">{item.count} Sold</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-6">Earnings History (Last 7 Days)</h3>
                    <div className="space-y-2">
                       {Object.keys(stats.earningsByDate || {}).sort().reverse().slice(0, 7).map(date => (
                         <div key={date} className="flex justify-between items-center py-2 border-b last:border-0 border-gray-50">
                            <span className="text-sm text-gray-500">{date}</span>
                            <span className="font-bold text-black text-sm">Rs. {stats.earningsByDate[date].toFixed(2)}</span>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
