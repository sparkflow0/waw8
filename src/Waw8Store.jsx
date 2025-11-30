
import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, Menu, X, Globe, Star, Zap, ChevronRight, Smartphone, Gamepad, Watch, ArrowRight, 
  Gift, Timer, Lock, Unlock, Flame, LayoutDashboard, Package, ShoppingBag, Users, BarChart3, 
  Settings, Plus, Search, Filter, MoreHorizontal, CheckCircle, Truck, AlertCircle, Download, ExternalLink, RefreshCw 
} from 'lucide-react';
import { auth } from './firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

// --- SHARED DATA & UTILS ---
const NEON_RED = '#FF0000';
const ADMIN_EMAIL = 'admin@waw8.com';

const INITIAL_PRODUCTS = [
  { id: 1, name: { en: "Cyber Deck Keyboard", ar: "لوحة مفاتيح سايبر" }, price: 89.99, category: "gaming", img: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=800", stock: 45, status: 'active', cost: 42, supplier: 'Local' },
  { id: 2, name: { en: "Neon Visor VR", ar: "نظارة واقع افتراضي" }, price: 299.00, category: "tech", img: "https://images.unsplash.com/photo-1622979135225-d2ba269fb1bd?auto=format&fit=crop&q=80&w=800", stock: 12, status: 'active', cost: 140, supplier: 'Alibaba' },
  { id: 3, name: { en: "Quantum Smartwatch", ar: "ساعة كوانتوم الذكية" }, price: 149.50, category: "wearables", img: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80&w=800", stock: 8, status: 'low stock', cost: 60, supplier: 'AliExpress' },
  { id: 4, name: { en: "Haptic Gaming Vest", ar: "سترة الألعاب الحسية" }, price: 120.00, category: "gaming", img: "https://images.unsplash.com/photo-1592155931584-901ac15763e3?auto=format&fit=crop&q=80&w=800", stock: 20, status: 'active', cost: 55, supplier: 'Temu' },
  { id: 5, name: { en: "Levitating Speaker", ar: "مكبر صوت عائم" }, price: 180.00, category: "tech", img: "https://images.unsplash.com/photo-1543512214-318c77a07298?auto=format&fit=crop&q=80&w=800", stock: 0, status: 'out of stock', cost: 80, supplier: 'Alibaba' },
  { id: 6, name: { en: "Streetwear Cyber Jacket", ar: "سترة سايبر عصرية" }, price: 210.00, category: "fashion", img: "https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&q=80&w=800", stock: 15, status: 'active', cost: 90, supplier: 'Temu' },
];

const INITIAL_ORDERS = [
  { 
    id: '#1024', 
    customer: "Sara Khalid", 
    date: "2024-10-02", 
    total: 428.00, 
    status: "Partially fulfilled", 
    items: [
      { name: "Neon Visor VR", qty: 1, price: 299 },
      { name: "Quantum Smartwatch", qty: 1, price: 129 },
    ],
    shipments: [{ id: 'FUL-3001', carrier: 'DHL', tracking: 'DHL392393', status: 'In transit', eta: '2 days' }],
    tags: ['High value', 'Express'],
    location: 'Riyadh Warehouse',
  },
  { 
    id: '#1023', 
    customer: "Omar Studio", 
    date: "2024-09-28", 
    total: 210.00, 
    status: "Unfulfilled", 
    items: [
      { name: "Streetwear Cyber Jacket", qty: 1, price: 210 },
    ],
    shipments: [],
    tags: ['Draft'],
    location: 'Jeddah Fulfillment',
  },
  { 
    id: '#1022', 
    customer: "Noor Lab", 
    date: "2024-09-20", 
    total: 569.00, 
    status: "Fulfilled", 
    items: [
      { name: "Haptic Gaming Vest", qty: 2, price: 120 },
      { name: "Cyber Deck Keyboard", qty: 1, price: 89 },
    ],
    shipments: [{ id: 'FUL-2999', carrier: 'Aramex', tracking: 'ARX1939331', status: 'Delivered', eta: 'Delivered' }],
    tags: ['Repeat buyer'],
    location: 'Riyadh Warehouse',
  },
];

const MOCK_DROPSHIP_RESULTS = [
  { name: "AliExpress: RGB Gaming Mouse", price: 12.50, img: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800", category: "gaming", supplier: "AliExpress", moq: 1 },
  { name: "Temu: LED Strip Lights 5M", price: 5.99, img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800", category: "tech", supplier: "Temu", moq: 5 },
  { name: "Alibaba: Bulk Smart Glasses", price: 45.00, img: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=800", category: "wearables", supplier: "Alibaba", moq: 50 },
  { name: "Temu: Smart LED Desk Lamp", price: 18.20, img: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800", category: "tech", supplier: "Temu", moq: 2 },
  { name: "AliExpress: Retro Handheld", price: 32.00, img: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800", category: "gaming", supplier: "AliExpress", moq: 1 },
  { name: "Alibaba: Carbon Fiber Watch Band", price: 9.40, img: "https://images.unsplash.com/photo-1508681827034-27f320e1f69d?auto=format&fit=crop&q=80&w=800", category: "wearables", supplier: "Alibaba", moq: 100 },
];

// --- MAIN APP COMPONENT ---
const Waw8Store = () => {
  const [view, setView] = useState('store'); // 'store' or 'admin'
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [cart, setCart] = useState([]);
  const [userPoints, setUserPoints] = useState(150);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState(null); // 'login' | 'signup' | null
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const role = fbUser.email === ADMIN_EMAIL ? 'admin' : 'customer';
        setUser({ email: fbUser.email, role });
      } else {
        setUser(null);
        setView('store');
      }
    });
    return () => unsubscribe();
  }, []);
  
  // Shared Actions
  const handleCheckout = () => {
    if (cart.length === 0) return;
    const newOrder = {
      id: `#${1000 + orders.length + 1}`,
      customer: "Guest User",
      date: new Date().toLocaleDateString(),
      total: cart.reduce((sum, item) => sum + item.price, 0),
      status: "Unfulfilled",
      items: cart.map(item => ({
        name: typeof item.name === 'object' ? item.name.en : item.name,
        qty: 1,
        price: item.price
      })),
      shipments: [],
      tags: ['Online Checkout'],
      location: 'Online Store'
    };
    setOrders([newOrder, ...orders]);
    setCart([]);
    alert("Order Placed! Check Admin Dashboard to fulfill.");
  };

  const addProduct = (newProduct) => {
    setProducts([newProduct, ...products]);
  };

  const handleLogin = async (email, password) => {
    setAuthError('');
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const role = cred.user.email === ADMIN_EMAIL ? 'admin' : 'customer';
      setUser({ email: cred.user.email, role });
      if (role === 'admin') {
        setView('admin');
      }
      setAuthMode(null);
      return { success: true, role };
    } catch (err) {
      setAuthError(err.message || 'Login failed');
      return { success: false, message: err.message };
    }
  };

  const handleSignup = async (email, password) => {
    setAuthError('');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const role = cred.user.email === ADMIN_EMAIL ? 'admin' : 'customer';
      setUser({ email: cred.user.email, role });
      setAuthMode(null);
      return { success: true, role };
    } catch (err) {
      setAuthError(err.message || 'Signup failed');
      return { success: false, message: err.message };
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setView('store');
  };

  const requestAdminAccess = () => {
    if (user?.role === 'admin') {
      setView('admin');
    } else {
      setAuthMode('login');
      alert('Admin access requires admin@waw8.com / Admin123!');
    }
  };

  return (
    <>
      {view === 'store' || user?.role !== 'admin' ? (
        <Storefront 
          products={products} 
          cart={cart} 
          setCart={setCart} 
          userPoints={userPoints} 
          setUserPoints={setUserPoints}
          onCheckout={handleCheckout}
          switchToAdmin={requestAdminAccess}
          onLoginRequest={() => setAuthMode('login')}
          currentUser={user}
        />
      ) : (
        <AdminDashboard 
          products={products} 
          setProducts={setProducts}
          orders={orders} 
          setOrders={setOrders}
          selectedOrder={selectedOrder}
          setSelectedOrder={setSelectedOrder}
          addProduct={addProduct}
          logout={logout}
          switchToStore={() => setView('store')}
        />
      )}
      <AuthModal 
        mode={authMode} 
        onClose={() => { setAuthMode(null); setAuthError(''); }} 
        onLogin={handleLogin} 
        onSignup={handleSignup} 
        onModeChange={setAuthMode}
        errorMessage={authError}
      />
    </>
  );
};

// --- ADMIN DASHBOARD COMPONENTS ---

const AdminDashboard = ({ products, setProducts, orders, setOrders, addProduct, selectedOrder, setSelectedOrder, switchToStore, logout }) => {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-6 border-b border-gray-100 flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded flex items-center justify-center text-white font-bold">W8</div>
          <span className="font-bold text-lg tracking-tight">Admin</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <AdminNavItem icon={LayoutDashboard} label="Home" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <AdminNavItem icon={ShoppingBag} label="Orders" count={orders.filter(o => o.status === 'Unfulfilled').length} active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} />
          <AdminNavItem icon={Package} label="Products" active={activeTab === 'products'} onClick={() => setActiveTab('products')} />
          <AdminNavItem icon={Truck} label="Fulfillment" active={activeTab === 'fulfillment'} onClick={() => setActiveTab('fulfillment')} />
          <AdminNavItem icon={Download} label="Dropshipping" active={activeTab === 'dropshipping'} onClick={() => setActiveTab('dropshipping')} badge="New" />
          <AdminNavItem icon={Users} label="Customers" active={activeTab === 'customers'} onClick={() => setActiveTab('customers')} />
          <AdminNavItem icon={BarChart3} label="Analytics" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
        </nav>

        <div className="p-4 border-t border-gray-100">
           <button onClick={switchToStore} className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-black w-full p-2 rounded hover:bg-gray-100">
             <ExternalLink size={16} /> Open Storefront
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
           <h1 className="text-xl font-bold capitalize">{activeTab}</h1>
           <div className="flex items-center gap-4">
             <button onClick={logout} className="text-sm text-gray-500 hover:text-black">Logout</button>
             <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600">A</div>
           </div>
        </header>

        <div className="p-8 max-w-6xl mx-auto">
          {activeTab === 'home' && <AdminHome orders={orders} products={products} />}
          {activeTab === 'products' && <AdminProducts products={products} setProducts={setProducts} />}
          {activeTab === 'orders' && (
            <AdminOrders 
              orders={orders} 
              setOrders={setOrders} 
              onSelectOrder={setSelectedOrder} 
            />
          )}
          {activeTab === 'fulfillment' && (
            <AdminFulfillment 
              orders={orders} 
              setOrders={setOrders} 
              onSelectOrder={setSelectedOrder}
            />
          )}
          {activeTab === 'dropshipping' && <AdminDropshipping addProduct={addProduct} />}
          {['customers', 'analytics'].includes(activeTab) && (
            <div className="text-center py-20 text-gray-400">
              <BarChart3 className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>This module is simulated in this demo.</p>
            </div>
          )}
        </div>
      </main>

      <OrderDetailDrawer order={selectedOrder} onClose={() => setSelectedOrder(null)} setOrders={setOrders} />
    </div>
  );
};

const AdminNavItem = ({ icon: Icon, label, active, onClick, count, badge }) => (
  <button 
    onClick={onClick}
    className={`flex items-center justify-between w-full p-2 rounded-lg text-sm font-medium transition-colors ${active ? 'bg-gray-100 text-black' : 'text-gray-600 hover:bg-gray-50 hover:text-black'}`}
  >
    <div className="flex items-center gap-3">
      <Icon size={20} />
      <span>{label}</span>
    </div>
    <div className="flex items-center gap-2">
      {badge && <span className="bg-purple-100 text-purple-700 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">{badge}</span>}
      {count > 0 && <span className="bg-black text-white text-xs px-2 py-0.5 rounded-full">{count}</span>}
    </div>
  </button>
);

// -- Admin Sub-Pages --

const AdminHome = ({ orders, products }) => {
  const unfulfilled = orders.filter(o => o.status !== 'Fulfilled');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 font-medium mb-1">Total Sales</div>
          <div className="text-2xl font-bold">${orders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 font-medium mb-1">Total Orders</div>
          <div className="text-2xl font-bold">{orders.length}</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 font-medium mb-1">Active Products</div>
          <div className="text-2xl font-bold">{products.length}</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 font-medium mb-1">Fulfillment queue</div>
          <div className="text-2xl font-bold">{unfulfilled.length}</div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 font-bold">Recent Activity</div>
          {orders.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No orders yet. Go to the store and buy something!</div>
          ) : (
            <div>
              {orders.slice(0,5).map(order => (
                <div key={order.id} className="p-4 border-b border-gray-100 flex justify-between items-center last:border-0">
                  <div>
                    <span className="font-medium text-black">{order.customer}</span> placed order <span className="font-medium">{order.id}</span>
                  </div>
                  <span className="text-gray-500 text-sm">{order.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 font-bold">Fulfillment to do</div>
          {unfulfilled.length === 0 ? (
            <div className="p-8 text-center text-gray-500">All orders are fulfilled.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {unfulfilled.map(order => (
                <div key={order.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-900">{order.id}</p>
                    <p className="text-xs text-gray-500">{order.customer}</p>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800">{order.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminProducts = ({ products, setProducts }) => {
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState({
    name: '',
    price: '',
    cost: '',
    category: 'tech',
    stock: 10,
    img: '',
    supplier: 'AliExpress',
  });

  const addDraftProduct = (e) => {
    e.preventDefault();
    if (!draft.name || !draft.price) return;
    const markupPrice = parseFloat(draft.price);
    const newProduct = {
      id: Date.now(),
      name: { en: draft.name, ar: draft.name },
      price: markupPrice,
      cost: draft.cost ? parseFloat(draft.cost) : Math.round(markupPrice / 2),
      category: draft.category,
      img: draft.img || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800",
      stock: Number(draft.stock) || 0,
      status: (Number(draft.stock) || 0) <= 3 ? 'low stock' : 'active',
      supplier: draft.supplier
    };
    setProducts([newProduct, ...products]);
    setDraft({ ...draft, name: '', price: '', cost: '', stock: 10, img: '' });
  };

  const filtered = products.filter(p => 
    (typeof p.name === 'object' ? p.name.en : p.name).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm col-span-2">
          <div className="flex justify-between items-center mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search products" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black" 
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-green-500"></span> Live
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="p-4 font-medium text-gray-500">Product</th>
                  <th className="p-4 font-medium text-gray-500">Status</th>
                  <th className="p-4 font-medium text-gray-500">Inventory</th>
                  <th className="p-4 font-medium text-gray-500">Category</th>
                  <th className="p-4 font-medium text-gray-500">Price</th>
                  <th className="p-4 font-medium text-gray-500">Supplier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(product => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="p-4 flex items-center gap-3">
                      <img src={product.img} alt="" className="w-10 h-10 rounded bg-gray-100 object-cover" />
                      <span className="font-medium text-gray-900 truncate max-w-[200px]">{typeof product.name === 'object' ? product.name.en : product.name}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                        product.status === 'active' ? 'bg-green-100 text-green-700' : 
                        product.status === 'low stock' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {product.status || 'active'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">{product.stock || 0} in stock</td>
                    <td className="p-4 text-gray-600 capitalize">{product.category}</td>
                    <td className="p-4 font-medium">${product.price}</td>
                    <td className="p-4 text-gray-500">{product.supplier || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Plus className="text-black" size={16} />
            <h3 className="font-bold text-lg">Add product</h3>
          </div>
          <form onSubmit={addDraftProduct} className="space-y-3">
            <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Name" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Price (USD)" type="number" step="0.01" value={draft.price} onChange={e => setDraft({ ...draft, price: e.target.value })} />
              <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Cost" type="number" step="0.01" value={draft.cost} onChange={e => setDraft({ ...draft, cost: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })}>
                <option value="tech">Tech</option>
                <option value="gaming">Gaming</option>
                <option value="wearables">Wearables</option>
                <option value="fashion">Fashion</option>
              </select>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Stock" type="number" value={draft.stock} onChange={e => setDraft({ ...draft, stock: e.target.value })} />
            </div>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Image URL" value={draft.img} onChange={e => setDraft({ ...draft, img: e.target.value })} />
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={draft.supplier} onChange={e => setDraft({ ...draft, supplier: e.target.value })}>
              <option>AliExpress</option>
              <option>Alibaba</option>
              <option>Temu</option>
              <option>Local</option>
            </select>
            <button type="submit" className="w-full bg-black text-white py-2 rounded-lg text-sm font-bold hover:bg-gray-800">
              Save to inventory
            </button>
            <p className="text-xs text-gray-500">Mirrors Shopify-style quick add: price, cost, stock, supplier.</p>
          </form>
        </div>
      </div>
    </div>
  );
};

const AdminOrders = ({ orders, setOrders, onSelectOrder }) => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fulfillOrder = (id) => {
    setOrders(orders.map(o => {
      if (o.id !== id) return o;
      const shipment = {
        id: `FUL-${Math.floor(Math.random() * 9000) + 1000}`,
        carrier: 'DHL',
        tracking: `DHL-${Math.floor(Math.random() * 999999)}`,
        status: 'Label purchased',
        eta: '3 days'
      };
      return { ...o, status: 'Fulfilled', shipments: o.shipments.length ? o.shipments : [shipment] };
    }));
  };

  const filtered = orders.filter(o => {
    const matchesStatus = statusFilter === 'all' ? true : o.status.toLowerCase().includes(statusFilter);
    const matchesSearch = o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders or customers"
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
        {['all','Unfulfilled','Partially fulfilled','Fulfilled'].map(f => (
          <button
            key={f}
            onClick={() => setStatusFilter(f === 'all' ? 'all' : f.toLowerCase())}
            className={`px-3 py-1 rounded-full border text-xs font-bold ${statusFilter === (f === 'all' ? 'all' : f.toLowerCase()) ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-300'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-medium text-gray-500">Order</th>
              <th className="p-4 font-medium text-gray-500">Date</th>
              <th className="p-4 font-medium text-gray-500">Customer</th>
              <th className="p-4 font-medium text-gray-500">Total</th>
              <th className="p-4 font-medium text-gray-500">Fulfillment</th>
              <th className="p-4 font-medium text-gray-500">Items</th>
              <th className="p-4 font-medium text-gray-500"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500">No orders found</td></tr>
            ) : filtered.map(order => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="p-4 font-bold text-gray-900">{order.id}</td>
                <td className="p-4 text-gray-600">{order.date}</td>
                <td className="p-4 text-gray-900">{order.customer}</td>
                <td className="p-4 text-gray-900">${order.total.toFixed(2)}</td>
                <td className="p-4">
                  {order.status === 'Unfulfilled' || order.status === 'Partially fulfilled' ? (
                    <button 
                      onClick={() => fulfillOrder(order.id)}
                      className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold hover:bg-yellow-200 transition-colors flex items-center gap-1"
                    >
                       Mark Fulfilled
                    </button>
                  ) : (
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center w-fit gap-1">
                      <CheckCircle size={12} /> Fulfilled
                    </span>
                  )}
                </td>
                <td className="p-4 text-gray-500 text-xs">{order.items.length} items</td>
                <td className="p-4 text-right">
                  <button onClick={() => onSelectOrder(order)} className="text-gray-600 hover:text-black text-sm flex items-center gap-1">
                    View <ChevronRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminDropshipping = ({ addProduct }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [markup, setMarkup] = useState(2);

  const handleImport = (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    
    // Simulate API delay
    setTimeout(() => {
      setLoading(false);
      // Pick random mock result
      const randomProduct = MOCK_DROPSHIP_RESULTS[Math.floor(Math.random() * MOCK_DROPSHIP_RESULTS.length)];
      setResult(randomProduct);
    }, 1500);
  };

  const confirmImport = () => {
    if (!result) return;
    const newProduct = {
      id: Date.now(),
      name: { en: result.name, ar: result.name }, // Simplified AR translation for demo
      price: result.price * markup, // Markup logic
      category: result.category,
      img: result.img,
      stock: 50,
      status: 'active',
      supplier: result.supplier,
      cost: result.price
    };
    addProduct(newProduct);
    alert(`${result.name} imported successfully to store!`);
    setUrl('');
    setResult(null);
  };

  const filtered = MOCK_DROPSHIP_RESULTS.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSupplier = supplierFilter === 'all' ? true : item.supplier === supplierFilter;
    return matchesSearch && matchesSupplier;
  });

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Dropshipping Importer</h2>
        <p className="text-gray-500">Paste a product URL from supported suppliers to import instantly or search catalog.</p>
      </div>

      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm space-y-6">
        <div className="flex gap-4 mb-8">
          <div className="flex flex-col items-center gap-2 opacity-50 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold">Ali</div>
            <span className="text-xs font-bold">AliExpress</span>
          </div>
          <div className="flex flex-col items-center gap-2 opacity-50 grayscale hover:grayscale-0 transition-all cursor-pointer">
             <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold">Te</div>
            <span className="text-xs font-bold">Temu</span>
          </div>
          <div className="flex flex-col items-center gap-2 opacity-50 grayscale hover:grayscale-0 transition-all cursor-pointer">
             <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">Am</div>
            <span className="text-xs font-bold">Amazon</span>
          </div>
        </div>

        <form onSubmit={handleImport} className="flex gap-2 mb-6">
          <input 
            type="url" 
            placeholder="https://www.aliexpress.com/item/..." 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
            required
          />
          <button 
            type="submit" 
            disabled={loading}
            className="bg-black text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-800 disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <RefreshCw className="animate-spin" size={20} /> : <Download size={20} />}
            Import
          </button>
        </form>

        <div className="flex flex-wrap gap-3 items-center">
          <input 
            type="text" 
            placeholder="Search catalog e.g. gaming mouse" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black text-sm"
          />
          <select value={supplierFilter} onChange={(e) => setSupplierFilter(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option value="all">All suppliers</option>
            <option value="AliExpress">AliExpress</option>
            <option value="Alibaba">Alibaba</option>
            <option value="Temu">Temu</option>
          </select>
          <div className="text-sm text-gray-600">
            Markup x{markup.toFixed(1)}
            <input type="range" min="1.3" max="3" step="0.1" value={markup} onChange={(e) => setMarkup(parseFloat(e.target.value))} className="w-32" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {filtered.map(item => (
            <div key={item.name} className="flex gap-3 border border-gray-200 rounded-lg p-3 items-center">
              <img src={item.img} className="w-16 h-16 object-cover rounded-md" alt="" />
              <div className="flex-1">
                <p className="font-bold text-gray-900">{item.name}</p>
                <p className="text-xs text-gray-500">{item.supplier} • MOQ {item.moq}</p>
                <p className="text-sm text-gray-700">Cost ${item.price.toFixed(2)} → Sell ${(item.price * markup).toFixed(2)}</p>
              </div>
              <button 
                onClick={() => setResult(item)} 
                className="px-3 py-2 bg-black text-white rounded-lg text-xs font-bold hover:bg-gray-800"
              >
                Import
              </button>
            </div>
          ))}
        </div>

        {result && (
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 animate-in fade-in slide-in-from-bottom-4">
            <h3 className="font-bold text-gray-500 text-xs uppercase mb-3">Product Found</h3>
            <div className="flex gap-4">
              <img src={result.img} className="w-24 h-24 object-cover rounded-md bg-white border border-gray-200" />
              <div className="flex-1">
                <h4 className="font-bold text-lg mb-1">{result.name}</h4>
                <div className="flex gap-4 text-sm mb-4">
                  <div>Cost: <span className="font-mono text-gray-500">${result.price.toFixed(2)}</span></div>
                  <div>Markup: <span className="font-mono text-green-600">+100%</span></div>
                  <div>Sell Price: <span className="font-mono font-bold">${(result.price * 2).toFixed(2)}</span></div>
                </div>
                <button onClick={confirmImport} className="bg-green-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-green-700 w-full">
                  Add to Store Inventory
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminFulfillment = ({ orders, setOrders, onSelectOrder }) => {
  const openOrders = orders.filter(o => o.status !== 'Fulfilled');

  const createLabel = (orderId) => {
    setOrders(orders.map(o => {
      if (o.id !== orderId) return o;
      const shipment = {
        id: `FUL-${Math.floor(Math.random() * 9000) + 1000}`,
        carrier: 'Aramex',
        tracking: `ARX-${Math.floor(Math.random() * 999999)}`,
        status: 'Label purchased',
        eta: '2-4 days'
      };
      return { ...o, shipments: o.shipments.length ? [...o.shipments, shipment] : [shipment], status: 'Partially fulfilled' };
    }));
  };

  const markDelivered = (orderId) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'Fulfilled', shipments: o.shipments.map(s => ({ ...s, status: 'Delivered', eta: 'Delivered' })) } : o));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-sm text-gray-500">Unfulfilled</p>
          <p className="text-3xl font-bold">{openOrders.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-sm text-gray-500">Queued labels</p>
          <p className="text-3xl font-bold">{openOrders.filter(o => o.shipments.length).length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-sm text-gray-500">Active carriers</p>
          <p className="text-3xl font-bold">3</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold">Fulfillment queue</h3>
          <span className="text-xs text-gray-500">Mirrors Shopify: purchase label, mark delivered.</span>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-3 font-medium text-gray-500">Order</th>
              <th className="p-3 font-medium text-gray-500">Items</th>
              <th className="p-3 font-medium text-gray-500">Shipments</th>
              <th className="p-3 font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {openOrders.length === 0 ? (
              <tr><td colSpan="4" className="p-8 text-center text-gray-500">All orders fulfilled</td></tr>
            ) : openOrders.map(order => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="p-3">
                  <div className="font-bold text-gray-900">{order.id}</div>
                  <div className="text-xs text-gray-500">{order.customer}</div>
                </td>
                <td className="p-3 text-gray-600">{order.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</td>
                <td className="p-3 text-xs text-gray-500">
                  {order.shipments.length === 0 ? 'No labels' : order.shipments.map(s => (
                    <div key={s.id} className="flex items-center gap-2">
                      <span className="font-mono text-gray-700">{s.id}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] uppercase bg-gray-100 text-gray-700">{s.status}</span>
                    </div>
                  ))}
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => onSelectOrder(order)} className="px-3 py-1 border border-gray-300 rounded-full text-xs font-bold hover:border-black">Details</button>
                    <button onClick={() => createLabel(order.id)} className="px-3 py-1 bg-black text-white rounded-full text-xs font-bold hover:bg-gray-800">Buy label</button>
                    <button onClick={() => markDelivered(order.id)} className="px-3 py-1 border border-green-600 text-green-700 rounded-full text-xs font-bold hover:bg-green-50">Mark delivered</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AuthModal = ({ mode, onClose, onLogin, onSignup, onModeChange, errorMessage }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!mode) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = mode === 'login' ? await onLogin(email, password) : await onSignup(email, password);
    if (res?.success === false && res.message) setError(res.message);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-md rounded-xl shadow-2xl p-6 space-y-4 z-10">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold">{mode === 'login' ? 'Sign in' : 'Create account'}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-black"><X /></button>
        </div>
        <p className="text-sm text-gray-500">Use admin@waw8.com / Admin123! for admin access.</p>
        {(error || errorMessage) && <div className="px-3 py-2 bg-red-50 text-red-700 text-sm rounded">{error || errorMessage}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input 
            type="email" 
            required 
            placeholder="Email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
          <input 
            type="password" 
            required 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
          <button type="submit" disabled={loading} className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 disabled:opacity-60">
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Sign up'}
          </button>
        </form>
        <div className="text-sm text-gray-500">
          {mode === 'login' ? (
            <>No account? <button onClick={() => { setEmail(''); setPassword(''); setError(''); onModeChange('signup'); }} className="text-black font-bold">Go to signup</button></>
          ) : (
            <>Have an account? <button onClick={() => { setEmail(''); setPassword(''); setError(''); onModeChange('login'); }} className="text-black font-bold">Back to login</button></>
          )}
        </div>
      </div>
    </div>
  );
};

const OrderDetailDrawer = ({ order, onClose, setOrders }) => {
  if (!order) return null;

  const markFulfilled = () => {
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'Fulfilled' } : o));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex justify-end">
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className="relative w-full max-w-xl bg-white h-full shadow-2xl border-l border-gray-200 overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase">Order</p>
            <h3 className="text-2xl font-bold">{order.id}</h3>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-black">
            <X />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.status === 'Fulfilled' ? 'bg-green-100 text-green-700' : order.status === 'Unfulfilled' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-700'}`}>
              {order.status}
            </span>
            <span className="text-sm text-gray-500">Location: {order.location}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm text-gray-700">
            <div>
              <p className="text-xs uppercase text-gray-500">Customer</p>
              <p className="font-bold">{order.customer}</p>
              <p className="text-gray-500">{order.date}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500">Tags</p>
              <div className="flex flex-wrap gap-2">
                {order.tags?.map(tag => (
                  <span key={tag} className="px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-[11px] font-bold uppercase">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-500 uppercase">Items</div>
            <div className="divide-y divide-gray-100">
              {order.items.map((item, idx) => (
                <div key={idx} className="px-4 py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-bold text-gray-900">{item.name}</p>
                    <p className="text-gray-500">{item.qty} units</p>
                  </div>
                  <p className="font-mono text-gray-700">${item.price.toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 flex items-center justify-between font-bold">
              <span>Total</span>
              <span className="text-gray-900">${order.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-500 uppercase">Fulfillment timeline</div>
            <div className="divide-y divide-gray-100">
              {order.shipments.length === 0 ? (
                <div className="px-4 py-4 text-sm text-gray-500">No labels purchased yet.</div>
              ) : order.shipments.map(s => (
                <div key={s.id} className="px-4 py-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Truck className="text-gray-400" size={16} />
                    <p className="font-bold text-gray-900">{s.carrier}</p>
                    <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-700">{s.status}</span>
                  </div>
                  <p className="text-gray-500 font-mono">{s.tracking}</p>
                  <p className="text-gray-400 text-xs">ETA: {s.eta}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={markFulfilled} className="flex-1 bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800">Mark fulfilled</button>
            <button onClick={onClose} className="flex-1 border border-gray-300 text-gray-800 py-3 rounded-lg font-bold hover:border-black">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};


// --- CUSTOMER STOREFRONT COMPONENT ---
// (Refactored to accept props for state lifting)
const Storefront = ({ products, cart, setCart, userPoints, setUserPoints, onCheckout, switchToAdmin, onLoginRequest, currentUser }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lang, setLang] = useState('en'); 
  const [activeCategory, setActiveCategory] = useState('all');
  const [notification, setNotification] = useState(null); 
  
  // Brand Colors
  const NEON_RED = '#FF0000';

  // Translations
  const t = {
    en: {
      brandName: "WAW8",
      tagline: "The Future is Now.",
      shopNow: "Shop the Future",
      viewCart: "Your Cart",
      addToCart: "Add to Cart",
      categories: "Categories",
      whyUs: "Why Waw8?",
      checkout: "Proceed to Checkout",
      total: "Total",
      emptyCart: "Your cart is empty.",
      heroTitle: "Next Gen Dropshipping",
      heroSub: "Curated tech, gaming gear, and futuristic lifestyle products.",
      feat1: "Digital Feel",
      feat2: "Arab Market Ready",
      feat3: "Premium Scarcity",
      products: "Trending Drops",
      footer: "© 2025 Waw8.com. All rights reserved.",
      dropsTitle: "Exclusive Loot Drops",
      dropsSub: "Use your Waw-Points to claim limited edition gear when the timer hits zero.",
      points: "PTS",
      claim: "CLAIM NOW",
      locked: "LOCKED",
      revealsIn: "REVEALS IN",
      soldOut: "SOLD OUT",
      cartBonus: "Spend $100 more for a Mystery Gift!",
      cartBonusUnlocked: "Mystery Gift Unlocked!",
      mystery: "Mystery Item",
    },
    ar: {
      brandName: "واويت",
      tagline: "المستقبل بين يديك",
      shopNow: "تسوّق الآن",
      viewCart: "عربة التسوق",
      addToCart: "أضف للسلة",
      categories: "التصنيفات",
      whyUs: "لماذا واويت؟",
      checkout: "إتمام الشراء",
      total: "المجموع",
      emptyCart: "السلة فارغة.",
      heroTitle: "الجيل القادم من التسوق",
      heroSub: "أحدث التقنيات، معدات الألعاب، ومنتجات المستقبل.",
      feat1: "طابع رقمي",
      feat2: "مصمم للسوق العربي",
      feat3: "ندرة وتميز",
      products: "أحدث العروض",
      footer: "© 2025 واويت.كوم. جميع الحقوق محفوظة.",
      dropsTitle: "صناديق الغنائم الحصرية",
      dropsSub: "استخدم نقاط واويت للحصول على معدات نادرة عند انتهاء العد التنازلي.",
      points: "نقطة",
      claim: "احصل عليها الآن",
      locked: "مغلق",
      revealsIn: "يكشف خلال",
      soldOut: "نفذت الكمية",
      cartBonus: "أنفق $100 إضافية للحصول على هدية غامضة!",
      cartBonusUnlocked: "تم فتح الهدية الغامضة!",
      mystery: "غرض غامض",
    }
  };

  const content = t[lang];
  const isRTL = lang === 'ar';

  // Prize Drops Data
  const [drops, setDrops] = useState([
    { 
      id: 101, 
      name: { en: "Golden PS5 Controller", ar: "يد تحكم ذهبية" }, 
      cost: 500, 
      qty: 5, 
      endTime: new Date(Date.now() + 1000 * 60 * 60 * 2).getTime(), 
      img: "https://images.unsplash.com/photo-1592840496011-bd441f71e9b8?auto=format&fit=crop&q=80&w=800",
      revealed: true 
    },
    { 
      id: 102, 
      name: { en: "Mystery Tech Box", ar: "صندوق تقني غامض" }, 
      cost: 300, 
      qty: 10, 
      endTime: new Date(Date.now() + 1000 * 15).getTime(), 
      img: "https://images.unsplash.com/photo-1515516089376-88db1e26e9c0?auto=format&fit=crop&q=80&w=800",
      revealed: false 
    },
    { 
      id: 103, 
      name: { en: "Neon Drone", ar: "طائرة درون نيون" }, 
      cost: 800, 
      qty: 2, 
      endTime: new Date(Date.now() + 1000 * 60 * 60 * 24).getTime(), 
      img: "https://images.unsplash.com/photo-1506947411487-a56738267384?auto=format&fit=crop&q=80&w=800",
      revealed: true 
    }
  ]);

  const [timers, setTimers] = useState({});

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const newTimers = {};
      
      let dropsUpdated = false;
      const newDrops = drops.map(drop => {
        const distance = drop.endTime - now;
        if (distance > 0) {
          const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((distance % (1000 * 60)) / 1000);
          newTimers[drop.id] = `${hours}h ${minutes}m ${seconds}s`;
          return drop;
        } else {
          newTimers[drop.id] = "00h 00m 00s";
          if (!drop.revealed) {
            dropsUpdated = true;
            return { ...drop, revealed: true };
          }
          return drop;
        }
      });

      setTimers(newTimers);
      if (dropsUpdated) setDrops(newDrops);

    }, 1000);

    return () => clearInterval(interval);
  }, [drops]);


  const filteredProducts = activeCategory === 'all' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  const addToCart = (product) => {
    setCart([...cart, product]);
    const pointsEarned = Math.floor(product.price);
    setUserPoints(prev => prev + pointsEarned);
    setNotification({
      msg: `+${pointsEarned} ${content.points}!`,
      sub: "Keep going to unlock prizes."
    });
    setTimeout(() => setNotification(null), 3000);
    setIsCartOpen(true);
  };

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const claimPrize = (drop) => {
    if (userPoints >= drop.cost && drop.qty > 0) {
       setUserPoints(prev => prev - drop.cost);
       const newDrops = drops.map(d => {
         if(d.id === drop.id) return {...d, qty: d.qty - 1};
         return d;
       });
       setDrops(newDrops);
       const prizeItem = {
         id: `prize-${drop.id}`,
         name: drop.name,
         price: 0,
         img: drop.img,
         isPrize: true
       };
       setCart([...cart, prizeItem]);
       setNotification({ msg: "PRIZE CLAIMED!", sub: "Check your cart." });
       setIsCartOpen(true);
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);
  const TARGET_AMOUNT = 200; 
  const progressPercent = Math.min((cartTotal / TARGET_AMOUNT) * 100, 100);

  return (
    <div className={`min-h-screen bg-black text-white font-sans selection:bg-[#FF0000] selection:text-white ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* --- Notification Toast --- */}
      {notification && (
        <div className="fixed top-24 right-4 z-[60] bg-[#FF0000] text-black px-6 py-4 rounded shadow-[0_0_20px_rgba(255,0,0,0.6)] animate-bounce-in">
           <div className="flex items-center gap-3">
             <Gift className="h-6 w-6 animate-bounce" />
             <div>
               <h4 className="font-black text-lg">{notification.msg}</h4>
               <p className="text-xs font-bold opacity-80">{notification.sub}</p>
             </div>
           </div>
        </div>
      )}

      {/* --- Navigation --- */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-b border-[#FF0000]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
              <span className="text-4xl font-black tracking-tighter" style={{ textShadow: `0 0 10px ${NEON_RED}` }}>
                {isRTL ? 'واويت' : 'WAW8'}
                <span className="text-[#FF0000]">.</span>
              </span>
            </div>

            <div className="hidden md:flex items-center space-x-8 rtl:space-x-reverse">
              <button onClick={() => setActiveCategory('all')} className="hover:text-[#FF0000] transition-colors uppercase tracking-widest text-sm font-bold">{content.products}</button>
              <div className="flex items-center gap-2 px-4 py-1 bg-zinc-900 border border-[#FF0000]/50 rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#FF0000] animate-pulse"></span>
                <span className="font-mono font-bold text-[#FF0000]">{userPoints} {content.points}</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
               <button 
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                className="p-2 text-zinc-400 hover:text-[#FF0000] transition-colors"
              >
                <span className="font-bold text-xs">{lang === 'en' ? 'AR' : 'EN'}</span>
              </button>
              {currentUser ? (
                <div className="text-xs text-zinc-400 px-3 py-1 border border-zinc-700 rounded-full">
                  {currentUser.email}
                </div>
              ) : (
                <button 
                  onClick={onLoginRequest}
                  className="px-3 py-1 text-sm border border-zinc-700 rounded-full text-zinc-200 hover:text-[#FF0000] hover:border-[#FF0000]"
                >
                  Sign in
                </button>
              )}

              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-white hover:text-[#FF0000] transition-colors group"
              >
                <ShoppingCart className="h-6 w-6" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#FF0000] text-black text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                    {cart.length}
                  </span>
                )}
              </button>
              
              <button 
                className="md:hidden p-2 text-white hover:text-[#FF0000]"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-zinc-900 border-b border-[#FF0000]/30">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
               <div className="px-3 py-2 flex items-center gap-2 text-[#FF0000] font-mono font-bold">
                 <Star className="h-4 w-4" /> {userPoints} {content.points}
               </div>
              <button onClick={() => { setActiveCategory('all'); setIsMenuOpen(false); }} className="block px-3 py-2 rounded-md text-base font-medium hover:bg-[#FF0000] hover:text-black w-full text-left rtl:text-right">{content.products}</button>
            </div>
          </div>
        )}
      </nav>

      {/* --- Hero Section --- */}
      <section className="relative pt-32 pb-10 lg:pt-48 lg:pb-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 opacity-20 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-[#FF0000] rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#FF0000] rounded-full blur-[120px]"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#FF0000]/50 bg-[#FF0000]/10 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#FF0000] animate-ping"></span>
            <span className="text-[#FF0000] text-xs font-bold tracking-widest uppercase">{content.tagline}</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-9xl font-black tracking-tighter mb-6 leading-none">
            {isRTL ? 'واويت' : 'WAW8'}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF0000] to-white">.COM</span>
          </h1>
          
          <p className="mt-4 max-w-2xl mx-auto text-xl text-zinc-400">
            {content.heroSub}
          </p>
          
          <div className="mt-10 flex justify-center gap-4">
            <button 
              onClick={() => document.getElementById('products').scrollIntoView()}
              className="px-8 py-4 bg-[#FF0000] text-black font-bold text-lg rounded-sm hover:bg-white hover:text-[#FF0000] transition-all duration-300 clip-path-slant flex items-center gap-2"
              style={{ boxShadow: `0 0 20px rgba(255, 0, 0, 0.4)` }}
            >
              {content.shopNow} <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* --- WAW8 DROPS (Gamification) --- */}
      <section className="py-16 bg-zinc-950 border-t border-b border-[#FF0000]/20 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#FF0000 1px, transparent 1px), linear-gradient(90deg, #FF0000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-2 flex items-center justify-center gap-3">
              <Flame className="text-[#FF0000] h-10 w-10 animate-bounce" /> 
              <span style={{ textShadow: '0 0 20px #FF0000' }}>{content.dropsTitle}</span>
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">{content.dropsSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {drops.map((drop) => {
               const isTimeUp = timers[drop.id] === "00h 00m 00s";
               const canAfford = userPoints >= drop.cost;
               const isStocked = drop.qty > 0;
               
               return (
                <div key={drop.id} className={`relative bg-black border-2 ${isTimeUp ? 'border-[#FF0000] shadow-[0_0_20px_rgba(255,0,0,0.3)]' : 'border-zinc-800'} rounded-xl overflow-hidden group`}>
                   {!drop.revealed && (
                     <div className="absolute inset-0 z-20 bg-black/90 flex flex-col items-center justify-center text-center p-4">
                        <Lock className="text-zinc-500 h-12 w-12 mb-2" />
                        <h3 className="text-xl font-bold text-white mb-1">{content.mystery}</h3>
                        <p className="text-[#FF0000] font-mono font-bold animate-pulse">{content.revealsIn} {timers[drop.id]}</p>
                     </div>
                   )}
                   <div className="h-48 overflow-hidden relative">
                     <img src={drop.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                     <div className="absolute top-2 right-2 bg-black/80 backdrop-blur border border-[#FF0000] px-3 py-1 rounded">
                       <span className="text-[#FF0000] font-mono font-bold">{drop.qty} LEFT</span>
                     </div>
                   </div>
                   <div className="p-6">
                     <div className="flex justify-between items-start mb-4">
                       <div>
                         <h3 className="text-lg font-bold text-white">{lang === 'en' ? drop.name.en : drop.name.ar}</h3>
                         <div className="flex items-center gap-2 mt-1">
                           <Timer className="h-4 w-4 text-zinc-500" />
                           <span className="text-sm font-mono text-zinc-400">{timers[drop.id]}</span>
                         </div>
                       </div>
                       <div className="text-right">
                         <span className="block text-2xl font-black text-[#FF0000]">{drop.cost}</span>
                         <span className="text-xs text-zinc-500 uppercase font-bold">{content.points}</span>
                       </div>
                     </div>
                     {drop.revealed ? (
                        <button 
                          onClick={() => claimPrize(drop)}
                          disabled={!canAfford || !isStocked}
                          className={`w-full py-3 font-bold uppercase tracking-wider text-sm clip-path-slant flex items-center justify-center gap-2 transition-all
                            ${!isStocked 
                              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                              : canAfford 
                                ? 'bg-[#FF0000] text-black hover:bg-white hover:shadow-[0_0_20px_#FF0000]' 
                                : 'bg-zinc-800 text-zinc-400 border border-zinc-700 cursor-not-allowed'}
                          `}
                        >
                          {!isStocked ? content.soldOut : canAfford ? <><Unlock className="h-4 w-4"/> {content.claim}</> : <><Lock className="h-4 w-4"/> {content.locked}</>}
                        </button>
                     ) : (
                       <div className="w-full py-3 bg-zinc-900 text-zinc-500 text-center font-bold uppercase text-sm border border-zinc-800">
                         ???
                       </div>
                     )}
                   </div>
                </div>
               );
            })}
          </div>
        </div>
      </section>

      {/* --- Categories --- */}
      <section className="py-10 border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-sm sticky top-20 z-40">
        <div className="max-w-7xl mx-auto px-4 flex justify-center gap-4 overflow-x-auto no-scrollbar">
           {[
             { id: 'all', icon: Star, label: isRTL ? 'الكل' : 'All' },
             { id: 'tech', icon: Smartphone, label: isRTL ? 'تقنية' : 'Tech' },
             { id: 'gaming', icon: Gamepad, label: isRTL ? 'ألعاب' : 'Gaming' },
             { id: 'wearables', icon: Watch, label: isRTL ? 'اكسسوارات' : 'Wearables' },
           ].map((cat) => (
             <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-6 py-2 rounded-full border transition-all whitespace-nowrap ${activeCategory === cat.id ? 'bg-[#FF0000] text-black border-[#FF0000]' : 'bg-transparent text-zinc-400 border-zinc-700 hover:border-[#FF0000] hover:text-white'}`}
             >
               <cat.icon className="h-4 w-4" />
               <span className="font-bold uppercase text-sm">{cat.label}</span>
             </button>
           ))}
        </div>
      </section>

      {/* --- Product Grid --- */}
      <section id="products" className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-12 flex items-center gap-3">
            <Zap className="text-[#FF0000]" /> {content.products}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div key={product.id} className="group relative bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-[#FF0000] transition-colors duration-300">
                <div className="aspect-square w-full overflow-hidden bg-zinc-800 relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10 opacity-60 group-hover:opacity-40 transition-opacity"></div>
                  <img 
                    src={product.img} 
                    alt={typeof product.name === 'object' ? (lang === 'en' ? product.name.en : product.name.ar) : product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 z-20">
                     <span className="bg-black/70 backdrop-blur text-[#FF0000] text-xs font-bold px-2 py-1 border border-[#FF0000]/30 rounded uppercase">
                       {product.category}
                     </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-white mb-2 truncate">
                    {typeof product.name === 'object' ? (lang === 'en' ? product.name.en : product.name.ar) : product.name}
                  </h3>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xl font-mono text-[#FF0000] font-bold">
                      ${product.price}
                    </span>
                    <button 
                      onClick={() => addToCart(product)}
                      className="bg-white text-black px-4 py-2 rounded-lg font-bold hover:bg-[#FF0000] hover:text-white transition-colors text-sm flex items-center gap-2"
                    >
                      {content.addToCart}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="bg-black border-t border-zinc-900 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-2xl font-black text-white mb-4">{isRTL ? 'واويت' : 'WAW8'}</p>
          <div className="flex justify-center gap-6 text-zinc-500 mb-8">
             <a href="#" className="hover:text-[#FF0000]">Instagram</a>
             <a href="#" className="hover:text-[#FF0000]">Twitter</a>
             <a href="#" className="hover:text-[#FF0000]">TikTok</a>
          </div>
          <button onClick={switchToAdmin} className="text-zinc-800 text-xs hover:text-zinc-600">Admin Login</button>
          <p className="text-zinc-600 text-sm mt-4">{content.footer}</p>
        </div>
      </footer>

      {/* --- Cart Sidebar --- */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
          <div className="relative w-full max-w-md bg-zinc-900 h-full shadow-2xl border-l border-[#FF0000]/20 flex flex-col transform transition-transform duration-300">
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <ShoppingCart className="text-[#FF0000]" /> {content.viewCart}
              </h2>
              <button onClick={() => setIsCartOpen(false)} className="text-zinc-400 hover:text-white">
                <X />
              </button>
            </div>

            <div className="px-6 py-4 bg-zinc-800/50 border-b border-zinc-800">
               <div className="flex justify-between text-xs font-bold mb-2 uppercase tracking-wide">
                 <span className={progressPercent === 100 ? "text-[#FF0000]" : "text-zinc-400"}>
                   {progressPercent === 100 ? content.cartBonusUnlocked : content.cartBonus}
                 </span>
                 <span className="text-[#FF0000]">{Math.floor(progressPercent)}%</span>
               </div>
               <div className="w-full h-3 bg-zinc-700 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-[#FF0000] transition-all duration-500 relative"
                   style={{ width: `${progressPercent}%` }}
                 >
                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                 </div>
               </div>
               {progressPercent === 100 && (
                 <div className="mt-2 text-[#FF0000] text-xs font-bold flex items-center gap-1 animate-bounce">
                   <Gift className="h-3 w-3" /> FREE GIFT ADDED AUTOMATICALLY
                 </div>
               )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center text-zinc-500 mt-20">
                  <p>{content.emptyCart}</p>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div key={idx} className={`flex gap-4 p-4 rounded-lg border ${item.isPrize ? 'bg-[#FF0000]/10 border-[#FF0000]' : 'bg-black/50 border-zinc-800'}`}>
                    <img src={item.img} alt="" className="w-16 h-16 object-cover rounded bg-zinc-800" />
                    <div className="flex-1">
                      <h4 className="font-bold text-sm text-white">{typeof item.name === 'object' ? (lang === 'en' ? item.name.en : item.name.ar) : item.name}</h4>
                      {item.isPrize ? (
                        <span className="text-[#FF0000] font-black text-sm uppercase">FREE PRIZE</span>
                      ) : (
                        <p className="text-[#FF0000] font-mono text-sm">${item.price}</p>
                      )}
                    </div>
                    {!item.isPrize && (
                      <button onClick={() => removeFromCart(idx)} className="text-zinc-500 hover:text-[#FF0000]">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="p-6 border-t border-zinc-800 bg-black/50">
              <div className="flex justify-between items-center mb-4 text-lg font-bold">
                <span>{content.total}</span>
                <span className="text-[#FF0000] font-mono">${cartTotal.toFixed(2)}</span>
              </div>
              <button onClick={() => { onCheckout(); setIsCartOpen(false); }} className="w-full bg-[#FF0000] text-black font-bold py-4 rounded hover:bg-white transition-colors uppercase tracking-wider">
                {content.checkout}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        ::-webkit-scrollbar {
          width: 8px;
          height: 0px;
        }
        ::-webkit-scrollbar-track {
          background: #000; 
        }
        ::-webkit-scrollbar-thumb {
          background: #333; 
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #FF0000; 
        }
        .clip-path-slant {
          clip-path: polygon(10% 0, 100% 0, 100% 100%, 0% 100%);
        }
        .rtl .clip-path-slant {
          clip-path: polygon(0 0, 90% 0, 100% 100%, 0 100%);
        }
        @keyframes bounce-in {
          0% { transform: translateY(-100%); opacity: 0; }
          60% { transform: translateY(10%); opacity: 1; }
          100% { transform: translateY(0); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Waw8Store;
