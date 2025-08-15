import React, { useState } from 'react';
import { Package, Truck, Home, CheckCircle, XCircle, ChevronLeft, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Tailwind CSS is assumed to be available
const customStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&display=swap');

  .app-container {
    font-family: 'Playfair Display', serif;
    background: #141414;
    color: #f0f0f0;
  }
  
  .card-bg {
    background-color: #1f1f1f;
  }
  
  .shadow-card {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.2);
  }
  
  .status-shipped {
    color: #ffd700; /* Gold */
  }
  .status-in-transit {
    color: #00bfff; /* Deep Sky Blue */
  }
  .status-delivered {
    color: #ffd700; /* Gold */
  }
  .status-cancelled {
    color: #e9967a; /* Dark Salmon */
  }

  .text-gold {
    color: #ffd700;
  }

  .bg-gold {
    background-color: #ffd700;
  }
`;

// Mock data for orders
const mockOrders = [
  {
    id: 'ORD-101',
    productName: 'Minimalist T-shirt',
    orderDate: '2023-10-25',
    status: 'Delivered',
    trackingHistory: [
      { id: 1, status: 'Order placed', date: '2023-10-25', time: '10:00 AM' },
      { id: 2, status: 'Shipped from warehouse', date: '2023-10-26', time: '02:30 PM' },
      { id: 3, status: 'In transit to local hub', date: '2023-10-28', time: '09:00 AM' },
      { id: 4, status: 'Out for delivery', date: '2023-10-29', time: '07:00 AM' },
      { id: 5, status: 'Delivered', date: '2023-10-29', time: '03:15 PM' },
    ],
  },
  {
    id: 'ORD-102',
    productName: 'Smart Watch',
    orderDate: '2023-10-27',
    status: 'In Transit',
    trackingHistory: [
      { id: 1, status: 'Order placed', date: '2023-10-27', time: '11:45 AM' },
      { id: 2, status: 'Shipped from warehouse', date: '2023-10-28', time: '01:00 PM' },
      { id: 3, status: 'In transit to local hub', date: '2023-10-30', time: '08:00 AM' },
    ],
  },
  {
    id: 'ORD-103',
    productName: 'Noise-Cancelling Headphones',
    orderDate: '2023-10-28',
    status: 'Shipped',
    trackingHistory: [
      { id: 1, status: 'Order placed', date: '2023-10-28', time: '09:00 AM' },
      { id: 2, status: 'Shipped from warehouse', date: '2023-10-29', time: '04:00 PM' },
    ],
  },
  {
    id: 'ORD-104',
    productName: 'Leather Satchel',
    orderDate: '2023-10-29',
    status: 'Cancelled',
    trackingHistory: [
      { id: 1, status: 'Order placed', date: '2023-10-29', time: '01:00 PM' },
      { id: 2, status: 'Order cancelled by customer', date: '2023-10-29', time: '02:00 PM' },
    ],
  },
];

// Main App Component
const App = () => {
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const handleTrackOrder = (order: any) => {
    setSelectedOrder(order);
  };

  const handleBackToList = () => {
    setSelectedOrder(null);
  };

  return (
    <div className="app-container min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl card-bg rounded-xl shadow-card p-6">
        <h1 className="text-3xl font-bold text-center mb-8 text-gold">Order Tracking</h1>
        <AnimatePresence mode="wait">
          {selectedOrder ? (
            <motion.div
              key="tracking-details"
              initial={{ x: 200, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -200, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <OrderDetails order={selectedOrder} onBack={handleBackToList} />
            </motion.div>
          ) : (
            <motion.div
              key="order-list"
              initial={{ x: -200, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 200, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <OrderList orders={mockOrders} onTrack={handleTrackOrder} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{customStyles}</style>
    </div>
  );
};

// Component to display the list of orders
const OrderList = ({ orders, onTrack }: { orders: any[]; onTrack: (o: any) => void }) => {
  return (
    <div className="space-y-4">
      {orders.map((order, index) => (
        <motion.div
          key={order.id}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 card-bg rounded-lg shadow-sm border border-gray-700"
        >
          <div className="flex items-center space-x-4 mb-2 sm:mb-0">
            <Package className="w-8 h-8 text-gold" />
            <div>
              <h3 className="text-lg font-semibold">{order.productName}</h3>
              <p className="text-sm text-gray-400">
                <span className="text-gold">Order ID:</span> {order.id}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className={`text-sm font-semibold p-1 px-3 rounded-full 
              ${order.status === 'Delivered' ? 'bg-green-600 text-white status-delivered' : ''}
              ${order.status === 'In Transit' ? 'bg-blue-600 text-white status-in-transit' : ''}
              ${order.status === 'Shipped' ? 'bg-yellow-600 text-white status-shipped' : ''}
              ${order.status === 'Cancelled' ? 'bg-red-600 text-white status-cancelled' : ''}
            `}>
              {order.status}
            </span>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onTrack(order)}
              className="bg-gold text-black px-4 py-2 rounded-full font-bold"
            >
              Track
            </motion.button>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// Component to display the detailed order tracking
const OrderDetails = ({ order, onBack }: { order: any; onBack: () => void }) => {
  const [showInstructions, setShowInstructions] = useState(false);
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Order placed': return <Package className="w-5 h-5 text-gold" />;
      case 'Shipped from warehouse': return <Truck className="w-5 h-5 text-yellow-500" />;
      case 'In transit to local hub': return <Truck className="w-5 h-5 text-blue-500" />;
      case 'Out for delivery': return <Home className="w-5 h-5 text-indigo-500" />;
      case 'Delivered': return <CheckCircle className="w-5 h-5 text-gold" />;
      case 'Order cancelled by customer': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const currentStatusIndex = order.trackingHistory.length - 1;

  return (
    <div>
      <div className="flex items-center mb-6">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="p-2 mr-2 text-gold hover:text-white rounded-full"
        >
          <ChevronLeft className="w-6 h-6" />
        </motion.button>
        <h2 className="text-2xl font-bold text-gold">Tracking Order: {order.id}</h2>
      </div>

      <div className="bg-gray-800 p-6 rounded-lg shadow-inner mb-6 border border-gray-700">
        <h3 className="text-xl font-semibold mb-2 text-gold">{order.productName}</h3>
        <p className="text-sm text-gray-400">Ordered on: {order.orderDate}</p>
      </div>

      {/* Total Instructions */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-inner mb-6 border border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-semibold text-gold">Delivery Instructions</h3>
          <button
            onClick={() => setShowInstructions((v) => !v)}
            className="px-3 py-1 rounded bg-gold text-black font-semibold hover:opacity-90 transition"
          >
            {showInstructions ? 'Hide' : 'Show'} Instructions
          </button>
        </div>
        {showInstructions && (
          <div className="text-sm text-gray-300 space-y-2">
            <p className="text-gray-400">Follow these steps for a smooth delivery experience:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Order placed — check your email for confirmation and details.</li>
              <li>Shipped — you’ll receive a tracking number once the carrier picks up the parcel.</li>
              <li>In transit — use the timeline below to follow your package to the local hub.</li>
              <li>Out for delivery — ensure someone is available at the delivery address.</li>
              <li>Delivered — inspect the package and report any issues within 48 hours.</li>
            </ol>
            <p className="text-gray-400">Need help? Contact support at <span className="text-gold">support@example.com</span>.</p>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {order.trackingHistory.map((step: any, index: number) => (
          <div key={step.id} className="relative flex items-center">
            {/* Vertical line connecting steps */}
            {index < order.trackingHistory.length - 1 && (
              <div className="absolute top-0 bottom-0 left-3.5 w-0.5 bg-gray-600"></div>
            )}
            
            <div className="flex items-center">
                {/* Status Icon */}
                <div className={`z-10 p-2 rounded-full ${index <= currentStatusIndex ? 'bg-gray-800 shadow-lg' : 'bg-gray-700'}`}>
                    {getStatusIcon(step.status)}
                </div>

                {/* Status details */}
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="ml-6 p-4 w-full rounded-lg bg-gray-800 shadow-sm border border-gray-700"
                >
                    <h4 className="text-lg font-medium text-white">
                        {step.status}
                    </h4>
                    <p className="text-sm text-gray-400 mt-1 flex items-center">
                        <Calendar className="w-4 h-4 mr-1 text-gray-500"/>
                        {step.date} at {step.time}
                    </p>
                </motion.div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
