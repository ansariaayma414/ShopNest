import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  XCircle,
  CreditCard,
} from "lucide-react";

export const OrderHistory = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchOrders = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/order/get`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          }
        );

        if (response.status === 401) {
          navigate("/login", {
            state: { from: { pathname: "/order-history" } },
          });
          return;
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          setError(data.message || "Unable to load your orders.");
          return;
        }

        setOrders(data.orders || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Order history fetch error:", err);
          setError("Could not connect to the server. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => controller.abort();
  }, [navigate]);

  const handleCancelOrder = async (orderId) => {
    if (cancellingId) return;
    setError("");
    setCancellingId(orderId);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/order/cancel/${orderId}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      if (response.status === 401) {
        navigate("/login", {
          state: { from: { pathname: "/order-history" } },
        });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || "Unable to cancel this order.");
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          (order._id || order.orderId) === orderId
            ? { ...order, orderStatus: "Cancelled" }
            : order
        )
      );
    } catch (err) {
      console.error("Cancel order error:", err);
      setError("Could not connect to the server. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#101412] px-4 text-[#A5AEA8]">
        <p className="animate-pulse text-sm">Loading your orders...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#101412] px-4 py-10 text-[#F4F6F4] sm:px-6 lg:px-10 lg:py-14">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#3D9B79]">
              Your Purchases
            </p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-3 text-sm text-[#A5AEA8]">
              View your previous orders and purchase details.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#303A34] bg-[#191F1C] px-5 py-3">
            <Package size={20} className="text-[#3D9B79]" />

            <div>
              <p className="text-xs text-[#A5AEA8]">Total Orders</p>

              <p className="text-lg font-bold">{orders.length}</p>
            </div>
          </div>
        </div>

        {error && (
          <p className="mb-6 rounded-xl border border-[#E16B6B]/30 bg-[#E16B6B]/10 px-4 py-3 text-sm text-[#E16B6B]">
            {error}
          </p>
        )}

        {orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => {
              const orderId = order._id || order.orderId;
              const formattedDate = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                : "—";

              const paymentLabel =
                order.paymentMethod === "COD"
                  ? "Cash on Delivery"
                  : order.paymentMethod || "—";

              const status = order.orderStatus || order.status || "Confirmed";
              const total = Number(order.totalAmount ?? order.total ?? 0);
              const isCancelled = status === "Cancelled";
              const canCancel = status === "Pending" || status === "Confirmed";

              return (
                <div
                  key={orderId}
                  className="overflow-hidden rounded-2xl border border-[#303A34] bg-[#191F1C] transition hover:border-[#3D9B79]/60"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#303A34] p-5 sm:p-6">
                    <div>
                      <p className="text-xs text-[#A5AEA8]">Order ID</p>

                      <h2 className="mt-1 text-sm font-bold text-[#F4F6F4] sm:text-base">
                        {orderId}
                      </h2>

                      <div className="mt-2 flex items-center gap-2 text-xs text-[#A5AEA8]">
                        <CalendarDays size={14} />
                        {formattedDate}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
                        isCancelled
                          ? "border-[#E16B6B]/40 bg-[#E16B6B]/10 text-[#E16B6B]"
                          : "border-[#305344] bg-[#1E3A2F] text-[#65C9A3]"
                      }`}
                    >
                      {isCancelled ? (
                        <XCircle size={15} />
                      ) : (
                        <CheckCircle2 size={15} />
                      )}
                      {status}
                    </span>
                  </div>

                  {/* Purchased Products */}
                  <div className="space-y-5 p-5 sm:p-6">
                    {(order.items || []).map((item) => {
                      const itemName = item.name || item.title;

                      return (
                        <div
                          key={item.productId || item._id || item.id}
                          className="flex items-center gap-4"
                        >
                          {/* Product Image */}
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E9EEEA] sm:h-24 sm:w-24">
                            <img
                              src={item.thumbnail}
                              alt={itemName}
                              className="h-full w-full object-contain p-2"
                              loading="lazy"
                            />
                          </div>

                          {/* Product Information */}
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-semibold leading-5 text-[#F4F6F4] sm:text-base">
                              {itemName}
                            </h3>

                            <p className="mt-2 text-xs text-[#A5AEA8]">
                              Quantity: {item.quantity}
                            </p>

                            <p className="mt-1 text-xs text-[#A5AEA8]">
                              ${Number(item.price).toFixed(2)} each
                            </p>
                          </div>

                          {/* Item Total */}
                          <p className="shrink-0 text-sm font-semibold text-[#F4F6F4] sm:text-base">
                            ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Order Footer */}
                  <div className="border-t border-[#303A34] bg-[#141916] p-5 sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-6">
                        {/* Order Total */}
                        <div>
                          <p className="mb-1 text-xs text-[#A5AEA8]">
                            Order Total
                          </p>

                          <p className="text-xl font-bold text-[#3D9B79]">
                            ${total.toFixed(2)}
                          </p>
                        </div>

                        {/* Payment Method */}
                        <div>
                          <p className="mb-1 text-xs text-[#A5AEA8]">
                            Payment Method
                          </p>

                          <p className="flex items-center gap-2 text-sm font-medium text-[#F4F6F4]">
                            <CreditCard
                              size={15}
                              className="text-[#3D9B79]"
                            />
                            {paymentLabel}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-3">
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(orderId)}
                            disabled={cancellingId === orderId}
                            className="inline-flex items-center justify-center rounded-xl border border-[#E16B6B]/50 px-5 py-3 text-sm font-semibold text-[#E16B6B] transition hover:bg-[#E16B6B]/10 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancellingId === orderId
                              ? "Cancelling..."
                              : "Cancel Order"}
                          </button>
                        )}

                        <Link
                          to={`/order-confirmation/${orderId}`}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3D9B79] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#328568]"
                        >
                          View Details
                          <ArrowRight size={17} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty Order History */
          <div className="flex min-h-[430px] flex-col items-center justify-center rounded-2xl border border-[#303A34] bg-[#191F1C] px-6 py-12 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-[#305344] bg-[#1E3A2F]">
              <ShoppingBag
                size={35}
                strokeWidth={1.6}
                className="text-[#3D9B79]"
              />
            </div>

            <h2 className="text-2xl font-bold text-[#F4F6F4]">No Orders Yet</h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-[#A5AEA8]">
              You haven&apos;t placed any orders yet. Start exploring our
              products and find something you love.
            </p>

            <Link
              to="/"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#3D9B79] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#328568]"
            >
              Start Shopping
              <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </div>
    </main>
  );
};

export default OrderHistory;
