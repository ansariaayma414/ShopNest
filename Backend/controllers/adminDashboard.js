import Product from "../models/product.js";
import Orders from "../models/orders.js";
import Users from "../models/users.js";

export const getDashboardStats = async () => {
  const [
    totalProducts,
    activeProducts,
    totalCustomers,
    totalOrders,
    orderStatusStats,
    orderValueStats,
    recentOrders
  ] = await Promise.all([

    // Total products
    Product.countDocuments(),

    // Active products
    Product.countDocuments({ isActive: true }),

    // Total customers
    Users.countDocuments({ role: "customer" }),

    // Total orders
    Orders.countDocuments(),

    // Group orders according to their status
    Orders.aggregate([
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 }
        }
      }
    ]),

    // Calculate total order value
    Orders.aggregate([
      {
        $group: {
          _id: null,
          totalValue: { $sum: "$totalAmount" }
        }
      }
    ]),

    // Fetch latest 5 orders
    Orders.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("userId", "name email")
      .select(
        "userId totalAmount orderStatus paymentStatus createdAt"
      )
      .lean()
  ]);

  return {
    overview: {
      totalProducts,
      activeProducts,
      totalCustomers,
      totalOrders,
      totalOrderValue: orderValueStats[0]?.totalValue || 0
    },

    orderStatusStats,

    recentOrders
  };
};
