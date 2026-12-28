import { getDashboardStats } from "./adminDashboard.js";

export const getDashboard = async (req, res) => {
  try {
    const dashboardData = await getDashboardStats();

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      data: dashboardData
    });

  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics"
    });
  }
};
