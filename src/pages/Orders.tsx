import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Truck, Home, CheckCircle, XCircle, ChevronLeft, Calendar } from 'lucide-react';

// --- MOCK DEPENDENCIES START ---
// These are mock components to make the user's code runnable.
// In a real application, you would import these from libraries like shadcn/ui.
const Card = ({ className, children }) => (
  <div className={`rounded-xl border border-gray-700 card-bg text-gray-200 shadow-card ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ className, children }) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>
    {children}
  </div>
);

const CardTitle = ({ className, children }) => (
  <h3 className={`font-semibold leading-none tracking-tight ${className}`}>
    {children}
  </h3>
);

const CardContent = ({ className, children }) => (
  <div className={`p-6 pt-0 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, className, variant, asChild, ...props }) => {
  let baseClasses = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50';
  let variantClasses = 'bg-gold text-black shadow hover:bg-yellow-400';

  if (variant === 'outline') {
    variantClasses = 'border border-gold bg-transparent shadow-sm hover:bg-gold hover:text-black';
  } else if (variant === 'ghost') {
    variantClasses = 'hover:bg-gray-800 hover:text-gold';
  }

  const combinedClasses = `${baseClasses} ${variantClasses} ${className}`;

  if (asChild) {
    return React.cloneElement(children, { className: combinedClasses, ...props });
  }

  return (
    <button className={combinedClasses} {...props}>
      {children}
    </button>
  );
};

const Separator = () => (
  <div className="shrink-0 bg-gray-700 h-[1px] w-full my-4" />
);

const Link = ({ to, children }) => (
  <span className="text-blue-400 hover:underline cursor-pointer" onClick={() => console.log(`Navigating to: ${to}`)}>{children}</span>
);

const Avatar = ({ children }) => (
  <div className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full">{children}</div>
);

const AvatarImage = ({ src, alt }) => (
  <img src={src} alt={alt} className="aspect-square h-full w-full" />
);

const AvatarFallback = ({ children }) => (
  <div className="flex h-full w-full items-center justify-center rounded-full bg-gray-700 text-gold">{children}</div>
);
// --- MOCK DEPENDENCIES END ---

// --- MOCK DATA START ---
// Mock data for orders with detailed item info and tracking history
const mockOrders = [
  {
    id: '101',
    productName: 'Vintage T-shirt',
    orderDate: '2023-10-25',
    status: 'Delivered',
    items: [
      { id: 'item1', name: 'Vintage T-Shirt', price: 25.50, quantity: 2, image_url: 'https://placehold.co/100x100?text=T-Shirt' },
      { id: 'item2', name: 'Denim Jeans', price: 50.00, quantity: 1, image_url: 'https://placehold.co/100x100?text=Jeans' },
    ],
    subtotal: 101.00,
    tax: 8.50,
    shipping: 5.00,
    total: 114.50,
    trackingHistory: [
      { id: 1, status: 'Order placed', date: '2023-10-25', time: '10:00 AM' },
      { id: 2, status: 'Shipped from warehouse', date: '2023-10-26', time: '02:30 PM' },
      { id: 3, status: 'In transit to local hub', date: '2023-10-28', time: '09:00 AM' },
      { id: 4, status: 'Out for delivery', date: '2023-10-29', time: '07:00 AM' },
      { id: 5, status: 'Delivered', date: '2023-10-29', time: '03:15 PM' },
    ],
  },
  {
    id: '102',
    productName: 'Smart Watch',
    orderDate: '2023-10-27',
    status: 'In Transit',
    items: [
      { id: 'item3', name: 'Smart Watch', price: 120.00, quantity: 1, image_url: 'https://placehold.co/100x100?text=Watch' },
    ],
    subtotal: 120.00,
    tax: 10.20,
    shipping: 0.00,
    total: 130.20,
    trackingHistory: [
      { id: 1, status: 'Order placed', date: '2023-10-27', time: '11:45 AM' },
      { id: 2, status: 'Shipped from warehouse', date: '2023-10-28', time: '01:00 PM' },
      { id: 3, status: 'In transit to local hub', date: '2023-10-30', time: '08:00 AM' },
    ],
  },
  {
    id: '103',
    productName: 'Noise-Cancelling Headphones',
    orderDate: '2023-10-28',
    status: 'Shipped',
    items: [
      { id: 'item4', name: 'Noise-Cancelling Headphones', price: 250.00, quantity: 1, image_url: 'https://placehold.co/100x100?text=Headphones' },
    ],
    subtotal: 250.00,
    tax: 21.25,
    shipping: 10.00,
    total: 281.25,
    trackingHistory: [
      { id: 1, status: 'Order placed', date: '2023-10-28', time: '09:00 AM' },
      { id: 2, status: 'Shipped from warehouse', date: '2023-10-29', time: '04:00 PM' },
    ],
  },
  {
    id: '104',
    productName: 'Leather Satchel',
    orderDate: '2023-10-29',
    status: 'Cancelled',
    items: [
      { id: 'item5', name: 'Leather Satchel', price: 150.00, quantity: 1, image_url: 'https://placehold.co/100x100?text=Satchel' },
    ],
    subtotal: 150.00,
    tax: 12.75,
    shipping: 0.00,
    total: 162.75,
    trackingHistory: [
      { id: 1, status: 'Order placed', date: '2023-10-29', time: '01:00 PM' },
      { id: 2, status: 'Order cancelled by customer', date: '2023-10-29', time: '02:00 PM' },
    ],
  },
];
// --- MOCK DATA END ---

// Custom styles for the dark theme and font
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

// Component to display the list of orders
const OrderList = ({ orders, onTrack }) => {
  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold text-center mb-8 text-gold">Your Orders</h2>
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
const OrderDetails = ({ order, onBack }) => {
  const getStatusIcon = (status) => {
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

      <div className="space-y-4">
        {order.trackingHistory.map((step, index) => (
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

// Main App Component
const App = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);

  const handleTrackOrder = (order) => {
    setSelectedOrder(order);
  };

  const handleBackToList = () => {
    setSelectedOrder(null);
  };

  return (
    <div className="app-container min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl card-bg rounded-xl shadow-card p-6">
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

export default App;
