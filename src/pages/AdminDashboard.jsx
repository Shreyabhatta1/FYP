import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  
  // Data State
  const [users, setUsers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [stats, setStats] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  // Toast State
  const [toast, setToast] = useState({ message: '', type: '' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: '' }), 3000);
  };

  // Search & Filter State
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userPage, setUserPage] = useState(1);
  
  const [restSearch, setRestSearch] = useState('');
  const [restCategoryFilter, setRestCategoryFilter] = useState('all');
  const [restPage, setRestPage] = useState(1);
  const itemsPerPage = 5;

  // Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'customer', phone: '', address: '' });

  const [isRestModalOpen, setIsRestModalOpen] = useState(false);
  const [editingRest, setEditingRest] = useState(null);
  const [restForm, setRestForm] = useState({ name: '', address: '', phone: '', category: '', description: '', isOpen: true, image: '', owner: '' });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes, resRes, aiRes] = await Promise.all([
        fetch('http://localhost:5000/api/admin/stats', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/admin/users', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/restaurant', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/ai/insights', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      
      setStats(await statsRes.json());
      setUsers(await usersRes.json());
      setRestaurants(await resRes.json());
      setAiInsights(await aiRes.json());
    } catch (err) {
      console.error("Failed to fetch admin data", err);
      showToast("Failed to load dashboard data.", "error");
    } finally {
      setLoading(false);
    }
  };

  // --- USER CRUD ---
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    const isEdit = !!editingUser;
    const url = isEdit ? `http://localhost:5000/api/admin/users/${editingUser._id}` : 'http://localhost:5000/api/admin/users';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(userForm)
      });
      if (res.ok) {
        setIsUserModalOpen(false);
        showToast(isEdit ? "User updated successfully!" : "User created successfully!");
        fetchData(); // Refresh data
      } else {
        const errorData = await res.json();
        showToast(errorData.message || "Operation failed", "error");
      }
    } catch (err) {
      showToast("Network error while saving user.", "error");
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          setUsers(users.filter(u => u._id !== id));
          showToast("User deleted successfully!");
        } else {
          showToast("Failed to delete user.", "error");
        }
      } catch (err) { showToast("Network error.", "error"); }
    }
  };

  const openUserModal = (user = null) => {
    setEditingUser(user);
    if (user) {
      setUserForm({ name: user.name, email: user.email, password: '', role: user.role, phone: user.phone || '', address: user.address || '' });
    } else {
      setUserForm({ name: '', email: '', password: '', role: 'customer', phone: '', address: '' });
    }
    setIsUserModalOpen(true);
  };

  // --- RESTAURANT CRUD ---
  const handleRestSubmit = async (e) => {
    e.preventDefault();
    const isEdit = !!editingRest;
    const url = isEdit ? `http://localhost:5000/api/admin/restaurants/${editingRest._id}` : 'http://localhost:5000/api/admin/restaurants';
    const method = isEdit ? 'PUT' : 'POST';

    let finalImageUrl = restForm.image;
    if (imageFile) {
      const formData = new FormData();
      formData.append('image', imageFile);
      try {
        const uploadRes = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          body: formData
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          finalImageUrl = uploadData.imageUrl;
        } else {
          showToast("Failed to upload image.", "error");
          return;
        }
      } catch (err) {
        showToast("Network error during image upload.", "error");
        return;
      }
    }

    try {
      const payload = { ...restForm, image: finalImageUrl };
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsRestModalOpen(false);
        showToast(isEdit ? "Restaurant updated successfully!" : "Restaurant created successfully!");
        fetchData(); // Refresh
      } else {
        const errorData = await res.json();
        showToast(errorData.message || "Operation failed", "error");
      }
    } catch (err) {
      showToast("Network error while saving restaurant.", "error");
    }
  };

  const handleDeleteRestaurant = async (id) => {
    if (window.confirm("Are you sure you want to remove this restaurant?")) {
      try {
        const res = await fetch(`http://localhost:5000/api/admin/restaurants/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          setRestaurants(restaurants.filter(r => r._id !== id));
          showToast("Restaurant deleted successfully!");
        } else {
          showToast("Failed to delete restaurant.", "error");
        }
      } catch (err) { showToast("Network error.", "error"); }
    }
  };

  const openRestModal = (rest = null) => {
    setEditingRest(rest);
    setImageFile(null);
    if (rest) {
      setRestForm({ name: rest.name, address: rest.address || '', phone: rest.phone || '', category: rest.category || '', description: rest.description || '', isOpen: rest.isOpen, image: rest.image || '', owner: rest.owner || '' });
    } else {
      setRestForm({ name: '', address: '', phone: '', category: '', description: '', isOpen: true, image: '', owner: '' });
    }
    setIsRestModalOpen(true);
  };

  // --- FILTERING & PAGINATION ---
  const filteredUsers = users.filter(u => 
    (userRoleFilter === 'all' || u.role === userRoleFilter) &&
    (u.name?.toLowerCase().includes(userSearch.toLowerCase()) || u.email?.toLowerCase().includes(userSearch.toLowerCase()))
  );
  const paginatedUsers = filteredUsers.slice((userPage - 1) * itemsPerPage, userPage * itemsPerPage);
  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));

  const filteredRestaurants = restaurants.filter(r =>
    (restCategoryFilter === 'all' || r.category === restCategoryFilter) &&
    (r.name?.toLowerCase().includes(restSearch.toLowerCase()))
  );
  const paginatedRests = filteredRestaurants.slice((restPage - 1) * itemsPerPage, restPage * itemsPerPage);
  const totalRestPages = Math.max(1, Math.ceil(filteredRestaurants.length / itemsPerPage));

  // --- GRAPH DATA GENERATORS ---
  const graphData = [
    { name: 'Mon', revenue: 4000, orders: 24 },
    { name: 'Tue', revenue: 3000, orders: 18 },
    { name: 'Wed', revenue: 2000, orders: 12 },
    { name: 'Thu', revenue: 2780, orders: 16 },
    { name: 'Fri', revenue: 1890, orders: 10 },
    { name: 'Sat', revenue: 2390, orders: 14 },
    { name: 'Sun', revenue: 3490, orders: 21 },
  ];

  const rolesCount = users.reduce((acc, user) => {
    acc[user.role] = (acc[user.role] || 0) + 1;
    return acc;
  }, {});
  
  const roleData = Object.keys(rolesCount).map(role => ({
    name: role.charAt(0).toUpperCase() + role.slice(1),
    value: rolesCount[role]
  }));
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const categoryCount = restaurants.reduce((acc, res) => {
    const cat = res.category || 'Other';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});
  const categoryData = Object.keys(categoryCount).map(cat => ({
    name: cat,
    count: categoryCount[cat]
  }));

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <Navbar />

      {/* TOAST COMPONENT */}
      {toast.message && (
        <div className={`fixed top-24 right-4 z-50 px-6 py-3 rounded-lg shadow-xl font-medium text-white animate-pop transition-all ${toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
          {toast.message}
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row gap-8">
          
          <aside className="w-full md:w-64 space-y-2 sticky top-24 self-start">
            <button onClick={() => setActiveTab('overview')} className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'overview' ? 'bg-black text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>📊 Overview</button>
            <button onClick={() => setActiveTab('users')} className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'users' ? 'bg-black text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>👥 Users</button>
            <button onClick={() => setActiveTab('restaurants')} className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'restaurants' ? 'bg-black text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>🍴 Restaurants</button>
            <button onClick={() => setActiveTab('reports')} className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'reports' ? 'bg-black text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>📄 Reports</button>
          </aside>

          <main className="flex-1">
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-fadeIn">
                <header>
                  <h1 className="text-3xl font-bold text-gray-900">Admin Overview</h1>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"><h3 className="text-gray-500 text-sm">Total Users</h3><p className="text-2xl font-bold">{stats?.totalUsers || 0}</p></div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"><h3 className="text-gray-500 text-sm">Active Restaurants</h3><p className="text-2xl font-bold">{stats?.activeRestaurants || 0}</p></div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"><h3 className="text-gray-500 text-sm">Daily Orders</h3><p className="text-2xl font-bold">{stats?.dailyOrders || 0}</p></div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"><h3 className="text-gray-500 text-sm">Total Revenue</h3><p className="text-2xl font-bold text-green-600">Rs. {stats?.totalRevenue || 0}</p></div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Revenue Graph */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-4">Revenue Trend (Last 7 Days)</h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={graphData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} />
                          <YAxis axisLine={false} tickLine={false} />
                          <RechartsTooltip />
                          <Legend />
                          <Line type="monotone" dataKey="revenue" stroke="#000" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Users by Role Graph */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-4">Users by Role</h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={roleData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                            label
                          >
                            {roleData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <RechartsTooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  
                  {/* Restaurants by Category Graph */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-2">
                    <h3 className="text-lg font-bold mb-4">Restaurants by Category</h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} />
                          <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
                          <RechartsTooltip />
                          <Bar dataKey="count" fill="#000" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'users' && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fadeIn">
                 <div className="flex justify-between items-center mb-6">
                   <h2 className="text-2xl font-bold">User Management</h2>
                   <button onClick={() => openUserModal()} className="px-4 py-2 bg-black text-white rounded-lg font-bold hover:bg-gray-800">+ Add User</button>
                 </div>
                 
                 <div className="flex gap-4 mb-6">
                   <input 
                     type="text" 
                     placeholder="Search users..." 
                     className="flex-1 px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-black"
                     value={userSearch}
                     onChange={(e) => {setUserSearch(e.target.value); setUserPage(1);}}
                   />
                   <select 
                     className="px-4 py-2 border rounded-lg outline-none"
                     value={userRoleFilter}
                     onChange={(e) => {setUserRoleFilter(e.target.value); setUserPage(1);}}
                   >
                     <option value="all">All Roles</option>
                     <option value="admin">Admin</option>
                     <option value="customer">Customer</option>
                     <option value="restaurant">Restaurant</option>
                     <option value="delivery">Delivery</option>
                   </select>
                 </div>

                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                        <tr>
                          <th className="px-6 py-3 font-semibold">User</th>
                          <th className="px-6 py-3 font-semibold">Role</th>
                          <th className="px-6 py-3 font-semibold">Created At</th>
                          <th className="px-6 py-3 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {paginatedUsers.map((u) => (
                          <tr key={u._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                                <p className="text-sm font-bold text-gray-900">{u.name}</p>
                                <p className="text-xs text-gray-500">{u.email}</p>
                            </td>
                            <td className="px-6 py-4 capitalize text-sm">{u.role}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                               {new Date(u.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 flex gap-3">
                              <button onClick={() => openUserModal(u)} className="text-blue-600 hover:underline text-sm font-bold">Edit</button>
                              <button onClick={() => handleDeleteUser(u._id)} className="text-red-600 hover:underline text-sm font-bold">Delete</button>
                            </td>
                          </tr>
                        ))}
                        {paginatedUsers.length === 0 && (
                          <tr><td colSpan="4" className="px-6 py-4 text-center text-gray-500">No users found.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex justify-between items-center text-sm text-gray-500">
                    <span>Showing {(userPage-1)*itemsPerPage + 1} to {Math.min(userPage*itemsPerPage, filteredUsers.length)} of {filteredUsers.length}</span>
                    <div className="flex gap-2">
                      <button disabled={userPage === 1} onClick={() => setUserPage(p => p-1)} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">Prev</button>
                      <button disabled={userPage >= totalUserPages} onClick={() => setUserPage(p => p+1)} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">Next</button>
                    </div>
                  </div>
              </div>
            )}

            {activeTab === 'restaurants' && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fadeIn">
                 <div className="flex justify-between items-center mb-6">
                   <h2 className="text-2xl font-bold">Restaurant Management</h2>
                   <button onClick={() => openRestModal()} className="px-4 py-2 bg-black text-white rounded-lg font-bold hover:bg-gray-800">+ Add Restaurant</button>
                 </div>

                 <div className="flex gap-4 mb-6">
                   <input 
                     type="text" 
                     placeholder="Search restaurants..." 
                     className="flex-1 px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-black"
                     value={restSearch}
                     onChange={(e) => {setRestSearch(e.target.value); setRestPage(1);}}
                   />
                 </div>

                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                        <tr>
                          <th className="px-6 py-3 font-semibold">Restaurant</th>
                          <th className="px-6 py-3 font-semibold">Category</th>
                          <th className="px-6 py-3 font-semibold">Updated At</th>
                          <th className="px-6 py-3 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {paginatedRests.map((r) => (
                          <tr key={r._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                                <p className="text-sm font-bold text-gray-900">{r.name}</p>
                                <p className="text-xs text-gray-500">{r.address}</p>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">{r.category}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                                {new Date(r.updatedAt || r.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 flex gap-3">
                              <button onClick={() => openRestModal(r)} className="text-blue-600 hover:underline text-sm font-bold">Edit</button>
                              <button onClick={() => handleDeleteRestaurant(r._id)} className="text-red-600 hover:underline text-sm font-bold">Delete</button>
                            </td>
                          </tr>
                        ))}
                        {paginatedRests.length === 0 && (
                          <tr><td colSpan="4" className="px-6 py-4 text-center text-gray-500">No restaurants found.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex justify-between items-center text-sm text-gray-500">
                    <span>Showing {(restPage-1)*itemsPerPage + 1} to {Math.min(restPage*itemsPerPage, filteredRestaurants.length)} of {filteredRestaurants.length}</span>
                    <div className="flex gap-2">
                      <button disabled={restPage === 1} onClick={() => setRestPage(p => p-1)} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">Prev</button>
                      <button disabled={restPage >= totalRestPages} onClick={() => setRestPage(p => p+1)} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">Next</button>
                    </div>
                  </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="space-y-6 animate-fadeIn">
                <header>
                  <h1 className="text-3xl font-bold text-gray-900">Reports & Exports</h1>
                  <p className="text-gray-500">Download system data for analysis.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* CSV Export Card */}
                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <div className="text-4xl mb-4">📊</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Orders Report (CSV)</h3>
                    <p className="text-gray-500 text-sm mb-6">Export all orders as a CSV file. Includes customer names, items, totals, discounts, promo codes, and timestamps.</p>
                    <button
                      onClick={() => {
                        window.open('http://localhost:5000/api/reports/admin/csv', '_blank');
                      }}
                      className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition-all transform hover:scale-105 shadow-lg"
                    >
                      ⬇️ Download CSV
                    </button>
                  </div>

                  {/* Stats Summary Card */}
                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <div className="text-4xl mb-4">📈</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Quick Stats</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-500">Total Users</span>
                        <span className="font-bold">{stats?.totalUsers || 0}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-500">Active Restaurants</span>
                        <span className="font-bold">{stats?.activeRestaurants || 0}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-500">Daily Orders</span>
                        <span className="font-bold">{stats?.dailyOrders || 0}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-gray-500">Total Revenue</span>
                        <span className="font-bold text-green-600">Rs. {stats?.totalRevenue || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* AI Prediction Card */}
                  <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-3xl shadow-xl text-white col-span-1 md:col-span-2 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10 text-8xl">🤖</div>
                    <div className="relative z-10">
                      <div className="flex items-center space-x-2 mb-4">
                        <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md">✨ AI POWERED</span>
                        <h3 className="text-xl font-bold">Predictive Demand Forecast</h3>
                      </div>
                      
                      <p className="text-indigo-100 text-lg mb-6 italic">
                        "{aiInsights?.prediction || "Analyzing trends..."}"
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                          <p className="text-xs text-indigo-200 uppercase font-bold mb-1">Peak Hour</p>
                          <p className="text-2xl font-black">{aiInsights?.stats?.peakHour || "--"}</p>
                        </div>
                        <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                          <p className="text-xs text-indigo-200 uppercase font-bold mb-1">Top Item</p>
                          <p className="text-xl font-black truncate">{aiInsights?.stats?.topItems?.[0] || "--"}</p>
                        </div>
                        <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                          <p className="text-xs text-indigo-200 uppercase font-bold mb-1">Data Points</p>
                          <p className="text-2xl font-black">{aiInsights?.stats?.totalOrders || "0"} Orders</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>

      {/* USER MODAL */}
      {isUserModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">{editingUser ? 'Edit User' : 'Add User'}</h2>
            <form onSubmit={handleUserSubmit} className="space-y-4">
              <input type="text" placeholder="Name" required className="w-full px-4 py-2 border rounded-lg" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} />
              <input type="email" placeholder="Email" required className="w-full px-4 py-2 border rounded-lg" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} />
              {!editingUser && <input type="text" placeholder="Password" required className="w-full px-4 py-2 border rounded-lg" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} />}
              <select className="w-full px-4 py-2 border rounded-lg" value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
                <option value="restaurant">Restaurant</option>
                <option value="delivery">Delivery</option>
              </select>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsUserModalOpen(false)} className="flex-1 py-2 border rounded-lg font-bold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-black text-white rounded-lg font-bold hover:bg-gray-800">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESTAURANT MODAL */}
      {isRestModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">{editingRest ? 'Edit Restaurant' : 'Add Restaurant'}</h2>
            <form onSubmit={handleRestSubmit} className="space-y-4">
              <input type="text" placeholder="Name" required className="w-full px-4 py-2 border rounded-lg" value={restForm.name} onChange={e => setRestForm({...restForm, name: e.target.value})} />
              <input type="text" placeholder="Address" className="w-full px-4 py-2 border rounded-lg" value={restForm.address} onChange={e => setRestForm({...restForm, address: e.target.value})} />
              <input type="text" placeholder="Category" className="w-full px-4 py-2 border rounded-lg" value={restForm.category} onChange={e => setRestForm({...restForm, category: e.target.value})} />
              {!editingRest && (
                <select className="w-full px-4 py-2 border rounded-lg bg-white" value={restForm.owner} onChange={e => setRestForm({...restForm, owner: e.target.value})}>
                  <option value="">Select Restaurant Owner (Optional)</option>
                  {users.filter(u => u.role === 'restaurant').map(u => (
                    <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Restaurant Image</label>
                <input type="file" accept="image/*" className="w-full px-4 py-2 border rounded-lg bg-gray-50" onChange={e => setImageFile(e.target.files[0])} />
                {editingRest && restForm.image && !imageFile && <p className="text-xs text-gray-500 mt-1">Leave blank to keep existing image</p>}
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={restForm.isOpen} onChange={e => setRestForm({...restForm, isOpen: e.target.checked})} />
                Is Open
              </label>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsRestModalOpen(false)} className="flex-1 py-2 border rounded-lg font-bold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-black text-white rounded-lg font-bold hover:bg-gray-800">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
