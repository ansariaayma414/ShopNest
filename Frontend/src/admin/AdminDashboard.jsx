import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  Plus,
  Search,
  Bell,
  Menu,
  ArrowUpRight,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";

import AddProductModal from "./AdminModal";

// Match this to the prefix where adminRoute is mounted in server.js / app.js
const ADMIN_API = "http://localhost:5000/admin";

const statusStyles = {
  Delivered: "bg-emerald-500/10 text-emerald-400",
  Processing: "bg-blue-500/10 text-blue-400",
  Confirmed: "bg-cyan-500/10 text-cyan-400",
  Shipped: "bg-purple-500/10 text-purple-400",
  Pending: "bg-amber-500/10 text-amber-400",
  Cancelled: "bg-red-500/10 text-red-400",
};

// Matches allowedTransitions in adminControllers.js
const allowedTransitions = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Products", icon: Package },
  { name: "Orders", icon: ShoppingBag },
  { name: "Customers", icon: Users },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Live MongoDB state
  const [dashboard, setDashboard] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [products, setProducts] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [openOrderMenu, setOpenOrderMenu] = useState(null);

  const showMessage = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: "", text: "" }), 4000);
  };

  // 1. Fetch real dashboard stats from GET /dashboard
  const fetchDashboard = async () => {
    setLoadingDashboard(true);
    try {
      const res = await fetch(`${ADMIN_API}/dashboard`, {
        credentials: "include",
      });
      const json = await res.json();

      if (!res.ok) {
        showMessage("error", json.message || "Failed to load dashboard stats.");
        return;
      }

      setDashboard(json.data);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      showMessage("error", "Could not connect to the backend server.");
    } finally {
      setLoadingDashboard(false);
    }
  };

  // 2. Fetch all orders from GET /orders
  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch(`${ADMIN_API}/orders`, {
        credentials: "include",
      });
      const json = await res.json();

      if (!res.ok) {
        showMessage("error", json.message || "Failed to load orders.");
        return;
      }

      setOrders(json.data?.orders || []);
    } catch (err) {
      console.error("Orders fetch error:", err);
      showMessage("error", "Could not connect to the backend server.");
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (activeTab === "Orders") {
      fetchOrders();
    }
  }, [activeTab]);

  // Helper to read counts from orderStatusStats aggregation
  const getStatusCount = (statusName) => {
    const found = dashboard?.orderStatusStats?.find(
      (item) => item._id === statusName
    );
    return found ? found.count : 0;
  };

  const totalOrdersCount = dashboard?.overview?.totalOrders || 0;
  const getPercent = (count) =>
    totalOrdersCount > 0 ? Math.round((count / totalOrdersCount) * 100) : 0;

  const statsCards = [
    {
      title: "Total Revenue",
      value: `₹${(dashboard?.overview?.totalOrderValue || 0).toLocaleString("en-IN")}`,
      subtitle: "From all orders",
      icon: IndianRupee,
    },
    {
      title: "Total Orders",
      value: String(dashboard?.overview?.totalOrders ?? 0),
      subtitle: `${getStatusCount("Delivered")} delivered`,
      icon: ShoppingBag,
    },
    {
      title: "Total Products",
      value: String(dashboard?.overview?.totalProducts ?? 0),
      subtitle: `${dashboard?.overview?.activeProducts ?? 0} active`,
      icon: Package,
    },
    {
      title: "Total Customers",
      value: String(dashboard?.overview?.totalCustomers ?? 0),
      subtitle: "Registered customers",
      icon: Users,
    },
  ];

  const openAddModal = () => {
    setEditingProduct(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setIsAddModalOpen(true);
  };

  // Add (POST /add) or Update (PATCH /update/:productId)
  const handleSaveProduct = async (productData) => {
    setSubmitting(true);
    try {
      const isEditing = Boolean(editingProduct?._id);
      const url = isEditing
        ? `${ADMIN_API}/update/${editingProduct._id}`
        : `${ADMIN_API}/add`;
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(productData),
      });

      const data = await res.json();

      if (!res.ok) {
        showMessage("error", data.message || "Something went wrong.");
        return;
      }

      if (isEditing) {
        setProducts((prev) =>
          prev.map((p) => (p._id === editingProduct._id ? data.product : p))
        );
        showMessage("success", "Product updated successfully.");
      } else {
        setProducts((prev) => [data.product, ...prev]);
        showMessage("success", "Product added successfully.");
      }

      setIsAddModalOpen(false);
      setEditingProduct(null);
      fetchDashboard(); // Refresh MongoDB counts
    } catch (err) {
      console.error("Product save error:", err);
      showMessage("error", "Could not connect to the backend server.");
    } finally {
      setSubmitting(false);
    }
  };

  // Soft delete (PATCH /delete/:productId)
  const handleDeleteProduct = async (productId) => {
    try {
      const res = await fetch(`${ADMIN_API}/delete/${productId}`, {
        method: "PATCH",
        credentials: "include",
      });
      const data = await res.json();

      if (!res.ok) {
        showMessage("error", data.message || "Failed to delete product.");
        return;
      }

      setProducts((prev) => prev.filter((p) => p._id !== productId));
      showMessage("success", "Product deleted successfully.");
      fetchDashboard(); // Refresh active product count
    } catch (err) {
      console.error("Delete error:", err);
      showMessage("error", "Could not connect to the backend server.");
    }
  };

  // Update order status (POST /:orderId with { orderStatus })
  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    try {
      const res = await fetch(`${ADMIN_API}/${orderId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderStatus: nextStatus }),
      });
      const data = await res.json();

      if (!res.ok) {
        showMessage("error", data.message || "Failed to update order status.");
        return;
      }

      // Update local state immediately for both tabs
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, orderStatus: nextStatus } : o
        )
      );
      setDashboard((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          recentOrders: prev.recentOrders.map((o) =>
            o._id === orderId ? { ...o, orderStatus: nextStatus } : o
          ),
        };
      });

      showMessage("success", `Order status updated to ${nextStatus}.`);
      fetchDashboard(); // Refresh aggregated orderStatusStats
    } catch (err) {
      console.error("Order status update error:", err);
      showMessage("error", "Could not connect to the backend server.");
    } finally {
      setOpenOrderMenu(null);
    }
  };

  const formatOrderDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderOrdersTable = (orderList, loading) => (
    <section className="overflow-hidden rounded-2xl border border-[#29372F] bg-[#171F1A]">
      <div className="flex items-center justify-between p-5 md:p-6">
        <div>
          <h3 className="text-lg font-semibold">
            {activeTab === "Orders" ? "All Orders" : "Recent Orders"}
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Latest customer transactions
          </p>
        </div>

        {activeTab !== "Orders" && (
          <button
            onClick={() => setActiveTab("Orders")}
            className="text-sm text-[#65D5A5] hover:text-white"
          >
            View All <ArrowUpRight size={15} className="inline" />
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left">
          <thead className="bg-[#202B24] text-xs uppercase text-gray-500">
            <tr>
              <th className="px-6 py-4">Order ID</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#29372F]">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-gray-400"
                >
                  Loading orders...
                </td>
              </tr>
            ) : orderList.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-gray-400"
                >
                  No orders found.
                </td>
              </tr>
            ) : (
              orderList.map((order) => {
                const nextStatuses =
                  allowedTransitions[order.orderStatus] || [];
                const customerLabel =
                  typeof order.userId === "object" && order.userId !== null
                    ? order.userId.name || order.userId.email
                    : String(order.userId || "Customer").slice(-6);

                return (
                  <tr key={order._id} className="hover:bg-[#202B24]/50">
                    <td className="px-6 py-5 text-sm font-medium">
                      #{order._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-6 py-5 text-sm text-gray-300">
                      {customerLabel}
                    </td>
                    <td className="px-6 py-5 text-sm text-gray-400">
                      {formatOrderDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-5 text-sm font-semibold">
                      ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                          statusStyles[order.orderStatus] ||
                          "bg-[#244A39] text-[#65D5A5]"
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="relative px-6 py-5">
                      <button
                        onClick={() =>
                          setOpenOrderMenu(
                            openOrderMenu === order._id ? null : order._id
                          )
                        }
                        className="text-gray-400 hover:text-white"
                      >
                        <MoreHorizontal size={20} />
                      </button>

                      {openOrderMenu === order._id && (
                        <div className="absolute right-6 top-12 z-20 w-44 rounded-xl border border-[#29372F] bg-[#141B17] p-1 shadow-xl">
                          {nextStatuses.length === 0 ? (
                            <p className="px-3 py-2 text-xs text-gray-500">
                              No further transitions
                            </p>
                          ) : (
                            nextStatuses.map((status) => (
                              <button
                                key={status}
                                onClick={() =>
                                  handleUpdateOrderStatus(order._id, status)
                                }
                                className="block w-full rounded-lg px-3 py-2 text-left text-xs text-gray-300 hover:bg-[#202B24] hover:text-white"
                              >
                                Mark {status}
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const completedPct = getPercent(getStatusCount("Delivered"));
  const processingPct = getPercent(
    getStatusCount("Confirmed") +
      getStatusCount("Processing") +
      getStatusCount("Shipped")
  );
  const pendingPct = getPercent(getStatusCount("Pending"));

  return (
    <div className="min-h-screen bg-[#101412] text-white flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#27332C] bg-[#141B17] transition-transform md:static md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-[#27332C] px-7 py-7">
          <h1 className="text-2xl font-bold tracking-tight">
            Shop<span className="text-[#3D9B79]">Nest</span>
          </h1>
          <p className="mt-1 text-xs text-gray-500">ADMIN PANEL</p>
        </div>

        <div className="flex-1 p-5">
          <p className="mb-4 text-xs uppercase tracking-widest text-gray-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActiveTab(item.name);
                    setIsSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    isActive
                      ? "bg-[#244A39] text-[#65D5A5]"
                      : "text-gray-400 hover:bg-[#202B24] hover:text-white"
                  }`}
                >
                  <item.icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#27332C] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#28563F] font-bold">
              A
            </div>
            <div>
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs text-gray-500">Admin Account</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-[#27332C] px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="text-gray-400 md:hidden"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-semibold">{activeTab}</h2>
              <p className="text-xs text-gray-500">Welcome back, Admin</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab("Products")}
              className="hidden text-gray-400 hover:text-white sm:block"
              title="Manage Products"
            >
              <Search size={20} />
            </button>

            <button
              onClick={() => setActiveTab("Orders")}
              className="relative text-gray-400 hover:text-white"
              title="View Orders"
            >
              <Bell size={20} />
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-400" />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#28563F] font-bold">
              A
            </div>
          </div>
        </header>

        {/* Feedback Banner */}
        {feedback.text && (
          <div className="px-5 pt-5 md:px-8">
            <div
              className={`rounded-xl border px-4 py-3 text-sm ${
                feedback.type === "error"
                  ? "border-red-500/30 bg-red-500/10 text-red-400"
                  : "border-[#3D9B79]/30 bg-[#244A39] text-[#65D5A5]"
              }`}
            >
              {feedback.text}
            </div>
          </div>
        )}

        {/* Active View */}
        <div className="space-y-8 p-5 md:p-8">
          {activeTab === "Dashboard" && (
            <>
              {/* Overview Heading */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Overview</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Here&apos;s what&apos;s happening with your store.
                  </p>
                </div>

                <button
                  onClick={openAddModal}
                  className="flex items-center gap-2 rounded-xl bg-[#3D9B79] px-5 py-3 text-sm font-semibold transition hover:bg-[#328568]"
                >
                  <Plus size={18} />
                  Add Product
                </button>
              </div>

              {/* Statistics (Live from MongoDB) */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {statsCards.map((stat) => (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-[#29372F] bg-[#171F1A] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-400">{stat.title}</p>

                      <div className="rounded-lg bg-[#244A39] p-2 text-[#65D5A5]">
                        <stat.icon size={19} />
                      </div>
                    </div>

                    <h3 className="mt-5 text-2xl font-bold">
                      {loadingDashboard ? "..." : stat.value}
                    </h3>

                    <p className="mt-3 text-xs text-gray-500">
                      {loadingDashboard ? "Loading..." : stat.subtitle}
                    </p>
                  </div>
                ))}
              </div>

              {/* Recent Orders (Live from MongoDB) */}
              {renderOrdersTable(dashboard?.recentOrders || [], loadingDashboard)}

              {/* Bottom Section */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#29372F] bg-[#171F1A] p-6">
                  <h3 className="font-semibold">Store Performance</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Calculated from live order statuses
                  </p>

                  <div className="mt-7 space-y-6">
                    {[
                      ["Orders Delivered", completedPct],
                      ["Orders In Progress", processingPct],
                      ["Orders Pending", pendingPct],
                    ].map(([name, value]) => (
                      <div key={name}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="text-gray-400">{name}</span>
                          <span>{value}%</span>
                        </div>

                        <div className="h-2 rounded-full bg-[#29372F]">
                          <div
                            className="h-full rounded-full bg-[#3D9B79]"
                            style={{ width: `${value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#29372F] bg-[#171F1A] p-6">
                  <h3 className="font-semibold">Quick Actions</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Manage your store quickly
                  </p>

                  <div className="mt-7 grid grid-cols-2 gap-3">
                    {[
                      [Plus, "Add Product", openAddModal],
                      [Package, "Manage Products", () => setActiveTab("Products")],
                      [ShoppingBag, "View Orders", () => setActiveTab("Orders")],
                      [Users, "Customers", () => setActiveTab("Customers")],
                    ].map(([Icon, label, action]) => (
                      <button
                        key={label}
                        onClick={action}
                        className="flex flex-col items-start gap-3 rounded-xl border border-[#29372F] p-4 transition hover:border-[#3D9B79] hover:bg-[#244A39]"
                      >
                        <Icon size={21} className="text-[#65D5A5]" />
                        <span className="text-sm font-medium">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "Products" && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Manage Products</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Add, update stock/details, or remove products from your store.
                  </p>
                </div>

                <button
                  onClick={openAddModal}
                  className="flex items-center gap-2 rounded-xl bg-[#3D9B79] px-5 py-3 text-sm font-semibold transition hover:bg-[#328568]"
                >
                  <Plus size={18} />
                  Add Product
                </button>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#29372F] bg-[#171F1A]">
                <div className="overflow-x-auto">
                  <table className="w-full whitespace-nowrap text-left">
                    <thead className="bg-[#202B24] text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-6 py-4">Product</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4">Stock</th>
                        <th className="px-6 py-4">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#29372F]">
                      {products.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-10 text-center text-sm text-gray-400"
                          >
                            No products loaded yet. Click &ldquo;Add Product&rdquo; to create one, or share your public GET products route so we can load all existing MongoDB products here.
                          </td>
                        </tr>
                      ) : (
                        products.map((product) => (
                          <tr
                            key={product._id}
                            className="hover:bg-[#202B24]/50"
                          >
                            <td className="px-6 py-4 text-sm font-medium">
                              {product.name}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-300">
                              {product.category}
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold">
                              ₹{product.price}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-300">
                              {product.stock}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => openEditModal(product)}
                                  className="flex items-center gap-1 rounded-lg bg-[#244A39] px-3 py-1.5 text-xs font-medium text-[#65D5A5] hover:bg-[#328568] hover:text-white"
                                >
                                  <Pencil size={14} />
                                  Update
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(product._id)}
                                  className="flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {activeTab === "Orders" && renderOrdersTable(orders, loadingOrders)}

          {activeTab === "Customers" && (
            <section className="rounded-2xl border border-[#29372F] bg-[#171F1A] p-6">
              <h2 className="text-xl font-bold">Customers</h2>
              <p className="mt-2 text-sm text-gray-400">
                Your current <code className="text-[#65D5A5]">adminRoute</code> doesn&apos;t have a customers endpoint yet. Once we add a <code className="text-[#65D5A5]">GET /customers</code> route on the backend (excluding password hashes), we can render the live customer table here.
              </p>
            </section>
          )}
        </div>
      </main>

      {/* Add / Edit Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleSaveProduct}
        editingProduct={editingProduct}
        submitting={submitting}
      />
    </div>
  );
}
