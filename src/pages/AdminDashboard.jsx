import React, { useState } from "react";
import { Send, Truck, Package, TrendingUp, Users, Leaf, MessageSquare, Bell, X, Check } from "lucide-react";

// Mock data generator
const generateMockData = () => {
  const farmers = [
    { id: 1, name: "Rajesh Kumar", role: "Farmer", image: "https://i.pravatar.cc/150?img=12", crops: ["Wheat", "Rice"], city: "Punjab", state: "Punjab" },
    { id: 2, name: "Priya Singh", role: "Farmer", image: "https://i.pravatar.cc/150?img=45", crops: ["Cotton", "Sugarcane"], city: "Gujarat", state: "Gujarat" },
    { id: 3, name: "Amit Patel", role: "Farmer", image: "https://i.pravatar.cc/150?img=33", crops: ["Tomatoes", "Onions"], city: "Maharashtra", state: "Maharashtra" },
    { id: 4, name: "Sunita Devi", role: "Farmer", image: "https://i.pravatar.cc/150?img=47", crops: ["Corn", "Wheat"], city: "Haryana", state: "Haryana" },
  ];

  const wholesalers = [
    { id: 5, name: "Ganesh Traders", role: "Wholesaler", image: "https://i.pravatar.cc/150?img=60", city: "Delhi", state: "Delhi", deliveryStatus: "On Time" },
    { id: 6, name: "Laxmi Distributors", role: "Wholesaler", image: "https://i.pravatar.cc/150?img=61", city: "Mumbai", state: "Maharashtra", deliveryStatus: "Delayed" },
    { id: 7, name: "Shiva Logistics", role: "Wholesaler", image: "https://i.pravatar.cc/150?img=62", city: "Bangalore", state: "Karnataka", deliveryStatus: "On Time" },
  ];

  const retailers = [
    { id: 8, name: "Fresh Mart", role: "Retailer", image: "https://i.pravatar.cc/150?img=51", sale: 45000, city: "Chennai", state: "Tamil Nadu" },
    { id: 9, name: "Green Grocers", role: "Retailer", image: "https://i.pravatar.cc/150?img=52", sale: 38000, city: "Kolkata", state: "West Bengal" },
    { id: 10, name: "Organic Store", role: "Retailer", image: "https://i.pravatar.cc/150?img=53", sale: 52000, city: "Pune", state: "Maharashtra" },
    { id: 11, name: "Farm Fresh", role: "Retailer", image: "https://i.pravatar.cc/150?img=54", sale: 41000, city: "Jaipur", state: "Rajasthan" },
  ];

  const crops = [
    { id: 1, name: "Wheat", farmer: "Rajesh Kumar", price: 25000, quantity: 500, status: "exported" },
    { id: 2, name: "Rice", farmer: "Rajesh Kumar", price: 30000, quantity: 600, status: "in-transit" },
    { id: 3, name: "Cotton", farmer: "Priya Singh", price: 45000, quantity: 300, status: "exported" },
    { id: 4, name: "Tomatoes", farmer: "Amit Patel", price: 18000, quantity: 400, status: "delivered" },
    { id: 5, name: "Corn", farmer: "Sunita Devi", price: 22000, quantity: 450, status: "exported" },
  ];

  return { farmers, wholesalers, retailers, crops, users: [...farmers, ...wholesalers, ...retailers] };
};

const AdminDashboard = ({ user, onLogout, theme, setTheme }) => {
  const [data, setData] = useState(generateMockData());
  const [wasteData, setWasteData] = useState({ wasted: 120, reused: 85 });
  const [selectedUser, setSelectedUser] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const { users, crops, farmers, wholesalers, retailers } = data;

  // Calculate statistics
  const totalFarmers = farmers.length;
  const totalUsers = users.length;
  const totalExports = crops.filter((crop) => crop.status === "exported").length;
  const monthlyRevenue = crops.reduce((acc, crop) => acc + (crop.price || 0), 0);
  const avgRetailSale = retailers.length > 0
    ? (retailers.reduce((acc, r) => acc + r.sale, 0) / retailers.length).toFixed(2)
    : 0;

  // Send message to specific user
  const sendMessage = () => {
    if (!selectedUser || !chatInput.trim()) return;
    const msg = {
      id: Date.now(),
      to: selectedUser.id,
      from: "Admin",
      text: chatInput,
      time: new Date().toLocaleTimeString(),
    };
    setChatMessages([...chatMessages, msg]);
    setChatInput("");
    addNotification(`Message sent to ${selectedUser.name}`, "success");
  };

  // Send message to wholesaler
  const sendMessageToWholesaler = (wholesaler, message) => {
    const msg = {
      id: Date.now(),
      to: wholesaler.id,
      from: "Admin",
      text: message,
      time: new Date().toLocaleTimeString(),
    };
    setChatMessages([...chatMessages, msg]);
    addNotification(`Message sent to ${wholesaler.name}: "${message}"`, "success");
  };

  // Broadcast to all users
  const broadcastToAll = () => {
    if (!broadcastMsg.trim()) return;
    const timestamp = new Date().toLocaleTimeString();
    users.forEach((u) => {
      const msg = {
        id: Date.now() + Math.random(),
        to: u.id,
        from: "Admin (Broadcast)",
        text: broadcastMsg,
        time: timestamp,
      };
      setChatMessages((prev) => [...prev, msg]);
    });
    addNotification(`Broadcast sent to all ${users.length} users!`, "success");
    setBroadcastMsg("");
  };

  // Add notification
  const addNotification = (message, type = "info") => {
    const notif = { id: Date.now(), message, type, time: new Date().toLocaleTimeString() };
    setNotifications((prev) => [notif, ...prev].slice(0, 10));
  };

  // Update waste data
  const updateWasteData = (type, value) => {
    setWasteData((prev) => ({ ...prev, [type]: Math.max(0, prev[type] + value) }));
    addNotification(`Waste data updated: ${type} ${value > 0 ? "increased" : "decreased"}`, "info");
  };

  // Update delivery status
  const updateDeliveryStatus = (wholesalerId, newStatus) => {
    setData((prev) => ({
      ...prev,
      wholesalers: prev.wholesalers.map((w) =>
        w.id === wholesalerId ? { ...w, deliveryStatus: newStatus } : w
      ),
      users: prev.users.map((u) =>
        u.id === wholesalerId ? { ...u, deliveryStatus: newStatus } : u
      ),
    }));
    addNotification(`Delivery status updated for wholesaler`, "success");
  };

  // Toggle theme
  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const reuseIdeas = [
    "Convert leftover vegetables into organic compost 🌱",
    "Supply unsold fruits to nearby NGOs 🍎",
    "Use surplus grains for livestock feeding 🐄",
    "Partner with biofuel plants for crop waste ♻️",
  ];

  return (
    <div className={`min-h-screen ${theme === "dark" ? "bg-gray-900 text-white" : "bg-gradient-to-br from-emerald-50 via-green-50 to-lime-50"}`}>
      {/* Header */}
      <header className={`shadow-md border-b-4 border-emerald-500 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className={`text-3xl font-extrabold ${theme === "dark" ? "text-white" : "bg-gradient-to-r from-emerald-700 to-lime-600 bg-clip-text text-transparent"}`}>
                🌾 FarmChainX Admin
              </h1>
              <p className={`text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"} mt-1`}>Supply Chain Management System</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleTheme}
                className={`p-2 ${theme === "dark" ? "bg-gray-700 text-white" : "bg-emerald-100 text-emerald-700"} rounded-full hover:bg-emerald-200 transition`}
              >
                {theme === "light" ? "🌙 Dark" : "☀️ Light"}
              </button>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 ${theme === "dark" ? "bg-gray-700" : "bg-emerald-100"} rounded-full hover:bg-emerald-200 transition`}
              >
                <Bell size={20} className={`${theme === "dark" ? "text-white" : "text-emerald-700"}`} />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>
              <button
                onClick={onLogout}
                className={`p-2 ${theme === "dark" ? "bg-red-700" : "bg-red-600"} text-white rounded-full hover:bg-red-700 transition`}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className={`fixed top-20 right-4 w-80 ${theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"} rounded-xl shadow-2xl border z-50 max-h-96 overflow-y-auto`}>
          <div className="p-4 border-b flex justify-between items-center">
            <h3 className={`font-bold ${theme === "dark" ? "text-white" : "text-gray-800"}`}>Notifications</h3>
            <button onClick={() => setShowNotifications(false)}>
              <X size={18} className={`${theme === "dark" ? "text-gray-300" : "text-gray-500"} hover:text-gray-700`} />
            </button>
          </div>
          <div className="p-2">
            {notifications.length === 0 ? (
              <p className={`text-center ${theme === "dark" ? "text-gray-400" : "text-gray-500"} py-4`}>No notifications</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 mb-2 rounded-lg ${
                    n.type === "success" ? (theme === "dark" ? "bg-green-900" : "bg-green-50") : (theme === "dark" ? "bg-blue-900" : "bg-blue-50")
                  }`}
                >
                  <p className={`text-sm ${theme === "dark" ? "text-gray-200" : "text-gray-800"}`}>{n.message}</p>
                  <span className={`text-xs ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>{n.time}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["overview", "farmers", "wholesalers", "retailers", "waste", "chat"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-semibold capitalize transition whitespace-nowrap ${
                activeTab === tab
                  ? (theme === "dark" ? "bg-emerald-700 text-white" : "bg-emerald-600 text-white")
                  : (theme === "dark" ? "bg-gray-700 text-gray-200 hover:bg-gray-600" : "bg-white text-gray-700 hover:bg-emerald-50")
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg border-l-4 border-emerald-500`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className={`text-sm font-semibold ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>Total Farmers</h3>
                    <p className={`text-3xl font-bold ${theme === "dark" ? "text-emerald-400" : "text-emerald-700"} mt-2`}>{totalFarmers}</p>
                    <p className={`text-xs ${theme === "dark" ? "text-emerald-300" : "text-emerald-600"} mt-1`}>Active users</p>
                  </div>
                  <Users className={`${theme === "dark" ? "text-emerald-400" : "text-emerald-500"}`} size={32} />
                </div>
              </div>

              <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg border-l-4 border-blue-500`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className={`text-sm font-semibold ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>Crops Exported</h3>
                    <p className={`text-3xl font-bold ${theme === "dark" ? "text-blue-400" : "text-blue-700"} mt-2`}>{totalExports}</p>
                    <p className={`text-xs ${theme === "dark" ? "text-blue-300" : "text-blue-600"} mt-1`}>This month</p>
                  </div>
                  <Package className={`${theme === "dark" ? "text-blue-400" : "text-blue-500"}`} size={32} />
                </div>
              </div>

              <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg border-l-4 border-purple-500`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className={`text-sm font-semibold ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>Total Users</h3>
                    <p className={`text-3xl font-bold ${theme === "dark" ? "text-purple-400" : "text-purple-700"} mt-2`}>{totalUsers}</p>
                    <p className={`text-xs ${theme === "dark" ? "text-purple-300" : "text-purple-600"} mt-1`}>All roles</p>
                  </div>
                  <Users className={`${theme === "dark" ? "text-purple-400" : "text-purple-500"}`} size={32} />
                </div>
              </div>

              <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg border-l-4 border-teal-500`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className={`text-sm font-semibold ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>Monthly Revenue</h3>
                    <p className={`text-2xl font-bold ${theme === "dark" ? "text-teal-400" : "text-teal-700"} mt-2`}>
                      ₹{monthlyRevenue.toLocaleString()}
                    </p>
                    <p className={`text-xs ${theme === "dark" ? "text-teal-300" : "text-teal-600"} mt-1`}>+12% from last month</p>
                  </div>
                  <TrendingUp className={`${theme === "dark" ? "text-teal-400" : "text-teal-500"}`} size={32} />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg`}>
              <h2 className={`text-xl font-bold ${theme === "dark" ? "text-white" : "text-gray-800"} mb-4`}>Quick Actions</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  onClick={() => setActiveTab("farmers")}
                  className={`p-4 ${theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-emerald-50 hover:bg-emerald-100"} rounded-xl transition text-center`}
                >
                  <Users className={`${theme === "dark" ? "text-emerald-400" : "text-emerald-600"} mx-auto mb-2`} size={24} />
                  <p className={`text-sm font-semibold ${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>View Farmers</p>
                </button>
                <button
                  onClick={() => setActiveTab("wholesalers")}
                  className={`p-4 ${theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-orange-50 hover:bg-orange-100"} rounded-xl transition text-center`}
                >
                  <Truck className={`${theme === "dark" ? "text-orange-400" : "text-orange-600"} mx-auto mb-2`} size={24} />
                  <p className={`text-sm font-semibold ${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>Track Delivery</p>
                </button>
                <button
                  onClick={() => setActiveTab("waste")}
                  className={`p-4 ${theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-lime-50 hover:bg-lime-100"} rounded-xl transition text-center`}
                >
                  <Leaf className={`${theme === "dark" ? "text-lime-400" : "text-lime-600"} mx-auto mb-2`} size={24} />
                  <p className={`text-sm font-semibold ${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>Waste Mgmt</p>
                </button>
                <button
                  onClick={() => setActiveTab("chat")}
                  className={`p-4 ${theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-blue-50 hover:bg-blue-100"} rounded-xl transition text-center`}
                >
                  <MessageSquare className={`${theme === "dark" ? "text-blue-400" : "text-blue-600"} mx-auto mb-2`} size={24} />
                  <p className={`text-sm font-semibold ${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>Send Messages</p>
                </button>
              </div>
            </div>
          </>
        )}

        {/* Farmers Tab */}
        {activeTab === "farmers" && (
          <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg`}>
            <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-emerald-400" : "text-emerald-700"} mb-6`}>👨‍🌾 Connected Farmers</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {farmers.map((farmer) => (
                <div key={farmer.id} className={`p-5 ${theme === "dark" ? "bg-gray-700" : "bg-gradient-to-br from-emerald-50 to-green-50"} rounded-xl shadow-md hover:shadow-xl transition`}>
                  <img
                    src={farmer.image}
                    alt={farmer.name}
                    className="w-20 h-20 rounded-full mx-auto object-cover border-4 border-white shadow"
                  />
                  <h4 className={`text-center font-bold ${theme === "dark" ? "text-white" : "text-gray-800"} mt-3`}>{farmer.name}</h4>
                  <p className={`text-sm text-center ${theme === "dark" ? "text-emerald-300" : "text-emerald-600"} font-semibold mt-1`}>
                    {farmer.crops.join(", ")}
                  </p>
                  <p className={`text-xs text-center ${theme === "dark" ? "text-gray-400" : "text-gray-500"} mt-2`}>
                    📍 {farmer.city}, {farmer.state}
                  </p>
                  <button
                    onClick={() => {
                      setSelectedUser(farmer);
                      setActiveTab("chat");
                    }}
                    className={`w-full mt-4 px-3 py-2 ${theme === "dark" ? "bg-emerald-700 hover:bg-emerald-600" : "bg-emerald-600 hover:bg-emerald-700"} text-white text-sm rounded-lg transition`}
                  >
                    Contact Farmer
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Wholesalers Tab */}
        {activeTab === "wholesalers" && (
          <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg`}>
            <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-orange-400" : "text-orange-700"} mb-6`}>🏭 Wholesalers & Delivery</h2>
            <div className="space-y-4">
              {wholesalers.map((wh) => (
                <div
                  key={wh.id}
                  className={`flex flex-col md:flex-row justify-between items-start md:items-center ${theme === "dark" ? "bg-gray-700" : "bg-gradient-to-r from-orange-50 to-yellow-50"} p-5 rounded-xl shadow-md hover:shadow-lg transition`}
                >
                  <div className="flex items-center gap-4 mb-4 md:mb-0">
                    <img
                      src={wh.image}
                      alt={wh.name}
                      className="w-16 h-16 rounded-full object-cover border-4 border-white shadow"
                    />
                    <div>
                      <p className={`font-bold text-lg ${theme === "dark" ? "text-white" : "text-gray-800"}`}>{wh.name}</p>
                      <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                        📍 {wh.city}, {wh.state}
                      </p>
                      <span
                        className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${
                          wh.deliveryStatus === "On Time"
                            ? (theme === "dark" ? "bg-green-900 text-green-300" : "bg-green-100 text-green-700")
                            : (theme === "dark" ? "bg-red-900 text-red-300" : "bg-red-100 text-red-700")
                        }`}
                      >
                        {wh.deliveryStatus}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => sendMessageToWholesaler(wh, "Please confirm delivery status.")}
                      className={`px-4 py-2 ${theme === "dark" ? "bg-orange-700 hover:bg-orange-600" : "bg-orange-600 hover:bg-orange-700"} text-white text-sm rounded-lg transition`}
                    >
                      <MessageSquare size={16} className="inline mr-1" />
                      Message
                    </button>
                    <button
                      onClick={() => updateDeliveryStatus(wh.id, "On Time")}
                      className={`px-4 py-2 ${theme === "dark" ? "bg-green-700 hover:bg-green-600" : "bg-green-600 hover:bg-green-700"} text-white text-sm rounded-lg transition`}
                    >
                      <Check size={16} className="inline mr-1" />
                      On Time
                    </button>
                    <button
                      onClick={() => updateDeliveryStatus(wh.id, "Delayed")}
                      className={`px-4 py-2 ${theme === "dark" ? "bg-red-700 hover:bg-red-600" : "bg-red-600 hover:bg-red-700"} text-white text-sm rounded-lg transition`}
                    >
                      Delayed
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Retailers Tab */}
        {activeTab === "retailers" && (
          <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg`}>
            <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-purple-400" : "text-purple-700"} mb-4`}>🛒 Retailers Overview</h2>
            <div className={`p-4 ${theme === "dark" ? "bg-purple-900" : "bg-purple-50"} rounded-lg mb-6`}>
              <p className={`text-lg ${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>
                Average Monthly Sale per Retailer:{" "}
                <span className={`font-bold text-2xl ${theme === "dark" ? "text-purple-300" : "text-purple-800"}`}>₹{avgRetailSale}</span>
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {retailers.map((r) => (
                <div
                  key={r.id}
                  className={`p-5 ${theme === "dark" ? "bg-gray-700" : "bg-gradient-to-br from-purple-50 to-pink-50"} rounded-xl shadow-md hover:shadow-xl transition text-center`}
                >
                  <img
                    src={r.image}
                    alt={r.name}
                    className="w-20 h-20 rounded-full mx-auto object-cover border-4 border-white shadow"
                  />
                  <p className={`mt-3 font-bold text-lg ${theme === "dark" ? "text-white" : "text-gray-800"}`}>{r.name}</p>
                  <p className={`text-xs ${theme === "dark" ? "text-gray-400" : "text-gray-500"} mt-1`}>
                    📍 {r.city}, {r.state}
                  </p>
                  <div className={`mt-4 p-3 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-lg`}>
                    <p className={`text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>Monthly Sales</p>
                    <p className={`text-xl font-bold ${theme === "dark" ? "text-purple-400" : "text-purple-700"}`}>₹{r.sale.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Waste Management Tab */}
        {activeTab === "waste" && (
          <div className="space-y-6">
            <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg`}>
              <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-lime-400" : "text-lime-700"} mb-6`}>♻️ Food Waste Management</h2>

              <div className="grid sm:grid-cols-2 gap-6 mb-6">
                <div className={`p-6 ${theme === "dark" ? "bg-gray-700" : "bg-gradient-to-br from-red-50 to-orange-50"} rounded-xl text-center shadow-md`}>
                  <h4 className={`text-lg font-semibold ${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>Total Waste</h4>
                  <p className={`text-4xl font-bold ${theme === "dark" ? "text-red-400" : "text-red-600"} mt-3`}>{wasteData.wasted} kg</p>
                  <div className="flex gap-2 justify-center mt-4">
                    <button
                      onClick={() => updateWasteData("wasted", 10)}
                      className={`px-3 py-1 ${theme === "dark" ? "bg-red-700 hover:bg-red-600" : "bg-red-600 hover:bg-red-700"} text-white rounded text-sm`}
                    >
                      +10 kg
                    </button>
                    <button
                      onClick={() => updateWasteData("wasted", -10)}
                      className={`px-3 py-1 ${theme === "dark" ? "bg-green-700 hover:bg-green-600" : "bg-green-600 hover:bg-green-700"} text-white rounded text-sm`}
                    >
                      -10 kg
                    </button>
                  </div>
                </div>

                <div className={`p-6 ${theme === "dark" ? "bg-gray-700" : "bg-gradient-to-br from-emerald-50 to-green-50"} rounded-xl text-center shadow-md`}>
                  <h4 className={`text-lg font-semibold ${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>Reused / Recycled</h4>
                  <p className={`text-4xl font-bold ${theme === "dark" ? "text-emerald-400" : "text-emerald-700"} mt-3`}>{wasteData.reused} kg</p>
                  <div className="flex gap-2 justify-center mt-4">
                    <button
                      onClick={() => updateWasteData("reused", 10)}
                      className={`px-3 py-1 ${theme === "dark" ? "bg-emerald-700 hover:bg-emerald-600" : "bg-emerald-600 hover:bg-emerald-700"} text-white rounded text-sm`}
                    >
                      +10 kg
                    </button>
                    <button
                      onClick={() => updateWasteData("reused", -10)}
                      className={`px-3 py-1 ${theme === "dark" ? "bg-red-700 hover:bg-red-600" : "bg-red-600 hover:bg-red-700"} text-white rounded text-sm`}
                    >
                      -10 kg
                    </button>
                  </div>
                </div>
              </div>

              <div className={`p-6 ${theme === "dark" ? "bg-gray-700" : "bg-lime-50"} rounded-xl`}>
                <h4 className={`text-lg font-bold ${theme === "dark" ? "text-white" : "text-gray-800"} mb-3`}>
                  💡 How to Reduce & Reuse Waste:
                </h4>
                <ul className="space-y-2">
                  {reuseIdeas.map((idea, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className={`${theme === "dark" ? "text-lime-400" : "text-lime-600"} font-bold`}>•</span>
                      <span className={`${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>{idea}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === "chat" && (
          <div className="space-y-6">
            {/* User Chat */}
            <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg`}>
              <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-blue-400" : "text-blue-700"} mb-6`}>💬 User Chat & Orders</h2>

              <div className="grid md:grid-cols-3 gap-6">
                {/* User list */}
                <div className="col-span-1 border-r border-gray-200 pr-4">
                  <h3 className={`text-md font-semibold ${theme === "dark" ? "text-gray-200" : "text-gray-700"} mb-3`}>
                    All Users ({users.length})
                  </h3>
                  <div className="space-y-2 overflow-y-auto" style={{ maxHeight: "400px" }}>
                    {users.map((u) => (
                      <div
                        key={u.id}
                        onClick={() => setSelectedUser(u)}
                        className={`cursor-pointer flex items-center gap-3 p-3 rounded-lg transition ${
                          selectedUser?.id === u.id
                            ? (theme === "dark" ? "bg-blue-900 border-2 border-blue-700" : "bg-blue-100 border-2 border-blue-300")
                            : (theme === "dark" ? "bg-gray-700 border-gray-600" : "border border-gray-200")
                        } hover:bg-blue-50`}
                      >
                        <img
                          src={u.image}
                          alt={u.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <p className={`font-semibold ${theme === "dark" ? "text-white" : "text-gray-800"}`}>{u.name}</p>
                          <p className={`text-xs ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>{u.role}</p>
                        </div>
                        {chatMessages.filter((m) => m.to === u.id).length > 0 && (
                          <span className="bg-blue-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                            {chatMessages.filter((m) => m.to === u.id).length}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chat window */}
                <div className="col-span-2 flex flex-col" style={{ height: "400px" }}>
                  {selectedUser ? (
                    <>
                      <div className={`p-3 ${theme === "dark" ? "bg-blue-900 border-blue-700" : "bg-blue-50 border-blue-200"} rounded-t-lg border-b-2`}>
                        <div className="flex items-center gap-3">
                          <img
                            src={selectedUser.image}
                            alt={selectedUser.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <p className={`font-bold ${theme === "dark" ? "text-white" : "text-gray-800"}`}>{selectedUser.name}</p>
                            <p className={`text-xs ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>{selectedUser.role}</p>
                          </div>
                        </div>
                      </div>
                      <div className={`flex-1 overflow-y-auto p-4 ${theme === "dark" ? "bg-gray-700" : "bg-gray-50"}`}>
                        {chatMessages.filter((m) => m.to === selectedUser.id).length === 0 ? (
                          <p className={`text-center ${theme === "dark" ? "text-gray-400" : "text-gray-400"} mt-20`}>No messages yet. Start the conversation!</p>
                        ) : (
                          chatMessages
                            .filter((m) => m.to === selectedUser.id)
                            .map((m) => (
                              <div key={m.id} className="mb-3">
                                <div className="flex justify-end">
                                  <div className={`p-3 rounded-lg max-w-xs shadow ${theme === "dark" ? "bg-blue-700 text-white" : "bg-blue-600 text-white"}`}>
                                    <p className="text-sm">{m.text}</p>
                                    <span className="text-xs opacity-75 mt-1 block">{m.time}</span>
                                  </div>
                                </div>
                              </div>
                            ))
                        )}
                      </div>
                      <div className={`flex items-center gap-2 p-3 ${theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-t"}`}>
                        <input
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                          placeholder="Type a message..."
                          className={`flex-1 border ${theme === "dark" ? "border-gray-600 bg-gray-700 text-white" : "border-gray-300"} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        />
                        <button
                          onClick={sendMessage}
                          className={`p-2 ${theme === "dark" ? "bg-blue-700 hover:bg-blue-600" : "bg-blue-600 hover:bg-blue-700"} text-white rounded-lg transition`}
                        >
                          <Send size={20} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className={`flex items-center justify-center h-full ${theme === "dark" ? "bg-gray-700" : "bg-gray-50"} rounded-lg`}>
                      <div className="text-center">
                        <MessageSquare size={48} className={`${theme === "dark" ? "text-gray-500" : "text-gray-300"} mx-auto mb-3`} />
                        <p className={`${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>Select a user to start chatting 💬</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Broadcast System */}
            <div className={`p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"} rounded-2xl shadow-lg`}>
              <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-emerald-400" : "text-emerald-700"} mb-4`}>📢 Admin Broadcast System</h2>
              <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"} mb-4`}>
                Send a system-wide message to all {users.length} users (e.g., "Crop price update", "System maintenance", or "Order shipment notice").
              </p>

              <div className="flex items-start gap-3">
                <textarea
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                  placeholder="Type broadcast message..."
                  className={`flex-1 border ${theme === "dark" ? "border-gray-600 bg-gray-700 text-white" : "border-gray-300"} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-24`}
                />
                <button
                  onClick={broadcastToAll}
                  disabled={!broadcastMsg.trim()}
                  className={`px-6 py-3 ${theme === "dark" ? "bg-emerald-700 hover:bg-emerald-600 disabled:bg-gray-600" : "bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300"} disabled:cursor-not-allowed text-white rounded-lg font-semibold transition flex items-center gap-2`}
                >
                  <Send size={18} />
                  Send to All
                </button>
              </div>

              {/* Recent Broadcasts */}
              <div className="mt-6">
                <h3 className={`font-semibold ${theme === "dark" ? "text-gray-200" : "text-gray-700"} mb-3`}>Recent Broadcasts</h3>
                <div className="space-y-2">
                  {chatMessages
                    .filter((m) => m.from === "Admin (Broadcast)")
                    .slice(0, 5)
                    .map((m) => (
                      <div key={m.id} className={`p-3 ${theme === "dark" ? "bg-emerald-900 border-emerald-700" : "bg-emerald-50 border-emerald-200"} rounded-lg border`}>
                        <p className={`text-sm ${theme === "dark" ? "text-gray-200" : "text-gray-700"}`}>{m.text}</p>
                        <span className={`text-xs ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>{m.time}</span>
                      </div>
                    ))}
                  {chatMessages.filter((m) => m.from === "Admin (Broadcast)").length === 0 && (
                    <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-500"} text-center py-4`}>No broadcasts sent yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default AdminDashboard
