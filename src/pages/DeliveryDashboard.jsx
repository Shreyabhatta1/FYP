import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

// Fix Leaflet marker icon
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const DeliveryDashboard = () => {
  const [activeTab, setActiveTab] = useState('assigned');
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const { token } = useAuth();

  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/orders/delivery-stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) { console.error(err); }
    };
    fetchStats();
  }, [token]);

  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/delivery/assigned', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setDeliveries(data);
      } catch (err) {
        console.error("Failed to fetch deliveries");
      } finally {
        setLoading(false);
      }
    };
    fetchDeliveries();
  }, [token]);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/delivery/status/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setDeliveries(deliveries.map(d => d._id === id ? { ...d, status } : d));
        // Refresh stats after delivered
        if (status === 'delivered') {
          const statsRes = await fetch('http://localhost:5000/api/orders/delivery-stats', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (statsRes.ok) setStats(await statsRes.json());
        }
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const assignedDeliveries = deliveries.filter(d => d.status !== 'delivered');
  const historyDeliveries = deliveries.filter(d => d.status === 'delivered');
  const currentList = activeTab === 'assigned' ? assignedDeliveries : historyDeliveries;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900">Delivery Panel</h1>
          <p className="text-gray-500">Track and manage your deliveries.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <div className="flex space-x-4 border-b border-gray-200">
              <button 
                onClick={() => setActiveTab('assigned')}
                className={`pb-4 text-sm font-bold transition-all ${activeTab === 'assigned' ? 'text-black border-b-2 border-black' : 'text-gray-400 hover:text-gray-600'}`}
              >
                Assigned ({assignedDeliveries.length})
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                className={`pb-4 text-sm font-bold transition-all ${activeTab === 'history' ? 'text-black border-b-2 border-black' : 'text-gray-400 hover:text-gray-600'}`}
              >
                History ({historyDeliveries.length})
              </button>
            </div>

            {/* Delivery Map */}
            {activeTab === 'assigned' && assignedDeliveries.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative z-0">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-500 rounded-full animate-ping inline-block"></span>
                    Live Delivery Map
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedDelivery 
                      ? `Showing route for: ${selectedDelivery.restaurant}`
                      : 'Select a delivery below to see its route'}
                  </p>
                </div>
                <div className="h-[250px] relative z-0">
                  <MapContainer 
                    center={[27.7172, 85.3240]} 
                    zoom={13} 
                    style={{ height: '100%', width: '100%', zIndex: 0 }}
                    scrollWheelZoom={true}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={[27.7172, 85.3240]}>
                      <Popup>🏪 Restaurant Pickup Point</Popup>
                    </Marker>
                    {selectedDelivery && (
                      <Marker position={[27.7100, 85.3180]}>
                        <Popup>📍 Customer: {selectedDelivery.address}</Popup>
                      </Marker>
                    )}
                  </MapContainer>
                </div>
              </div>
            )}

            {/* Delivery Cards */}
            <div className="grid gap-4">
              {currentList.map((delivery) => (
                <div 
                  key={delivery._id} 
                  onClick={() => activeTab === 'assigned' && setSelectedDelivery(delivery)}
                  className={`bg-white p-6 rounded-2xl shadow-sm border transition-all animate-fadeIn cursor-pointer ${
                    selectedDelivery?._id === delivery._id 
                      ? 'border-black ring-2 ring-black/10' 
                      : 'border-gray-100 hover:shadow-md'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">#{delivery._id.slice(-8)}</span>
                      <h3 className="text-xl font-bold text-gray-900 mt-1">{delivery.restaurant}</h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      delivery.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      delivery.status === 'assigned' ? 'bg-blue-100 text-blue-700' : 
                      delivery.status === 'picked_up' ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {delivery.status === 'picked_up' ? 'IN TRANSIT' : delivery.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-start space-x-3 text-sm">
                      <span className="text-lg">🏪</span>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Pickup From</p>
                        <p className="text-gray-700 font-medium">{delivery.restaurant}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 text-sm">
                      <span className="text-lg">📍</span>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Deliver To</p>
                        <p className="text-gray-700 font-medium">{delivery.address}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <span className="text-lg">💰</span>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Collect</p>
                        <p className="font-bold text-black text-lg">{delivery.total}</p>
                      </div>
                    </div>
                  </div>

                  {delivery.status !== 'delivered' && (
                    <div className="flex space-x-3">
                      {delivery.status === 'assigned' && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateStatus(delivery._id, 'picked_up'); }}
                          className="flex-1 bg-black text-white py-3 rounded-xl font-bold shadow-lg hover:bg-gray-800 transition-all"
                        >
                          🏪 Pick Up Order
                        </button>
                      )}
                      {delivery.status === 'picked_up' && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateStatus(delivery._id, 'delivered'); }}
                          className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-green-700 transition-all"
                        >
                          ✅ Mark as Delivered
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {currentList.length === 0 && (
                <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-100">
                  <div className="text-4xl mb-4">{activeTab === 'assigned' ? '📭' : '📋'}</div>
                  <p className="text-gray-400 font-medium">
                    {activeTab === 'assigned' ? 'No active deliveries right now.' : 'No delivery history yet.'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar - Stats */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold mb-4 text-gray-900">Performance Analytics</h2>
              {stats ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Deliveries Done</span>
                    <span className="text-lg font-bold text-black">{stats.totalDeliveries}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Total Earnings (5%)</span>
                    <span className="text-lg font-bold text-green-600">NPR {stats.totalEarnings?.toFixed(2)}</span>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-50">
                    <h3 className="text-xs font-bold text-gray-400 uppercase mb-3">Earnings History</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                       {Object.keys(stats.earningsByDate || {}).sort().reverse().map(date => (
                         <div key={date} className="flex justify-between items-center text-xs">
                            <span className="text-gray-500">{date}</span>
                            <span className="font-bold text-black">Rs. {stats.earningsByDate[date].toFixed(2)}</span>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-100 rounded w-full"></div>
                  <div className="h-4 bg-gray-100 rounded w-2/3"></div>
                </div>
              )}
            </div>

            {/* Quick Guide */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-3">Quick Guide</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start gap-3">
                  <span className="text-blue-500 font-bold">1.</span>
                  <p><span className="font-bold text-gray-800">Assigned</span> — Head to the restaurant to pick up</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-orange-500 font-bold">2.</span>
                  <p><span className="font-bold text-gray-800">Pick Up</span> — Confirm you have the food</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-green-500 font-bold">3.</span>
                  <p><span className="font-bold text-gray-800">Deliver</span> — Drop off and mark delivered</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DeliveryDashboard;
