import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ShoppingCart, Clock, Truck, CheckCircle } from "lucide-react";
import { formatCurrency, formatDate, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user?.business) redirect("/login");

  const businessId = user.business.id;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalToday, pending, onDelivery, completed, recentOrders] =
    await Promise.all([
      db.order.count({
        where: { businessId, createdAt: { gte: today } },
      }),
      db.order.count({
        where: { businessId, status: "processing" },
      }),
      db.order.count({
        where: { businessId, status: "on_delivery" },
      }),
      db.order.count({
        where: { businessId, status: "delivered" },
      }),
      db.order.findMany({
        where: { businessId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          items: { include: { product: true } },
        },
      }),
    ]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome back, {user.name}. Here&apos;s your business overview.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Orders Today"
          value={totalToday}
          icon={ShoppingCart}
          color="purple"
        />
        <StatsCard
          title="Pending Orders"
          value={pending}
          icon={Clock}
          color="orange"
        />
        <StatsCard
          title="On Delivery"
          value={onDelivery}
          icon={Truck}
          color="blue"
        />
        <StatsCard
          title="Completed"
          value={completed}
          icon={CheckCircle}
          color="green"
        />
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
        </div>
        {recentOrders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingCart size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No orders yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Share your order link to start receiving orders
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left text-xs font-medium text-gray-500 px-6 py-3">
                    Order
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 px-6 py-3">
                    Customer
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 px-6 py-3">
                    Total
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 px-6 py-3">
                    Status
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 px-6 py-3">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {order.customerName}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {formatCurrency(order.totalPrice)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        className={
                          STATUS_COLORS[
                            order.status as keyof typeof STATUS_COLORS
                          ] || ""
                        }
                      >
                        {STATUS_LABELS[
                          order.status as keyof typeof STATUS_LABELS
                        ] || order.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
