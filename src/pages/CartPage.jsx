import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Cart from '../components/Cart';

const CartPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Shopping Cart</h1>
        <div className="max-w-2xl mx-auto">
          <Cart isOpen={true} onClose={() => navigate('/')} />
        </div>
      </div>
    </div>
  );
};

export default CartPage;

