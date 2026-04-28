import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

// Fix Leaflet marker icon issue
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Internal component to handle map movement
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 15, { animate: true });
    }
  }, [center, map]);
  return null;
};

const TrackOrder = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const socket = useSocket();
  const [driverLocation, setDriverLocation] = useState([27.7172, 85.3240]); // Default Kathmandu
  const [status, setStatus] = useState("Loading...");
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/orders/my-orders`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        const order = data.find(o => o._id === id);
        if (order) {
          setOrderDetails(order);
          setStatus(order.status);
        }
      } catch (err) { console.error(err); }
    };
    fetchOrder();
  }, [id, token]);

  useEffect(() => {
    if (!socket || !id) return;

    socket.emit("join_room", id);

    socket.on("location_update", (data) => {
      setDriverLocation([data.lat, data.lng]);
    });

    socket.on("receive_order_update", (data) => {
      setStatus(data.status);
    });

    return () => {
      socket.off("location_update");
      socket.off("receive_order_update");
    };
  }, [id, socket]);

  if (['Completed', 'Delivered'].includes(status)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <div className="text-6xl mb-6">✅</div>
          <h2 className="text-3xl font-black mb-4">Order Delivered!</h2>
          <p className="text-gray-500 mb-8">This order has already been completed. You can find your invoice in the "My Orders" section.</p>
          <button onClick={() => window.history.back()} className="bg-black text-white px-8 py-3 rounded-2xl font-bold">Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Track Order</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-50">
                  <span className="text-gray-500">Order ID</span>
                  <span className="font-bold text-sm">#{id?.slice(-6).toUpperCase()}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-50">
                  <span className="text-gray-500">Status</span>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase">
                    {status}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-2">Delivery Partner</h3>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl">🚴</div>
                <div>
                  <p className="font-bold text-gray-900">Fast Rider</p>
                  <p className="text-xs text-gray-500">Live GPS tracking active</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 h-[600px] rounded-3xl overflow-hidden shadow-xl border-4 border-white relative z-0">
            {driverLocation && (
              <MapContainer 
                key={driverLocation.toString()}
                center={driverLocation} 
                zoom={15} 
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={false}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={driverLocation} />
              </MapContainer>
            )}

            <div className="absolute bottom-6 left-6 right-6 bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-lg z-[1000] border border-white/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                  <p className="text-sm font-bold text-gray-800">Live GPS Tracking</p>
                </div>
                <p className="text-xs text-gray-500">Updating live</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TrackOrder;
