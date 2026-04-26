"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  formatCurrency,
  formatDate,
  STATUS_LABELS,
  STATUS_COLORS,
  ORDER_STATUSES,
  type OrderStatus,
} from "@/lib/utils";
import {
  Search,
  Filter,
  ArrowUpDown,
  ClipboardList,
  CheckCircle,
  Package,
  Truck,
  CreditCard,
  ChevronDown,
  FileText,
  Eye,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  subtotal: number;
  product: { name: string };
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  address: string;
  deliveryOption: string;
  paymentMethod: string;
  status: string;
  totalPrice: number;
  notes: string | null;
  paymentProofUrl: string | null;
  createdAt: string;
  items: OrderItem[];
}

const statusActions: Record<string, { next: OrderStatus; label: string; icon: React.ElementType }> = {
  processing: { next: "paid", label: "Mark as Paid", icon: CreditCard },
  paid: { next: "packing", label: "Mark as Packing", icon: Package },
  packing: { next: "on_delivery", label: "Mark as On Delivery", icon: Truck },
  on_delivery: { next: "delivered", label: "Mark as Delivered", icon: CheckCircle },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search) params.set("search", search);
      params.set("sortOrder", sortOrder);

      const res = await fetch(`/api/orders?${params}`);
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, sortOrder]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();

        // Send WhatsApp notification when marked as paid
        if (newStatus === "paid" && updated.business) {
          const trackingUrl = `${window.location.origin}/order/${updated.business.slug}/track/${updated.id}`;
          const waNumber = updated.customerPhone.replace(/\D/g, "");
          const message = encodeURIComponent(
            `Hi ${updated.customerName}, your payment for order *${updated.orderNumber}* has been confirmed!\n\n` +
            `Business: ${updated.business.name}\n` +
            `Total: ${formatCurrency(updated.totalPrice)}\n\n` +
            `Track your order here:\n${trackingUrl}\n\n` +
            `Thank you for your order!`
          );
          window.open(`https://wa.me/${waNumber}?text=${message}`, "_blank");
        }

        fetchOrders();
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(updated);
        }
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportPDF = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search) params.set("search", search);

      const res = await fetch(`/api/orders/export?${params}`);
      if (!res.ok) return;

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `orders-${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500 mt-1">Manage and track all your orders</p>
        </div>
        <Button variant="outline" onClick={handleExportPDF}>
          <FileText size={16} />
          Export PDF
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, order number, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"
          />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <button
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 text-sm hover:border-gray-400 transition-colors bg-white"
          >
            <Filter size={16} className="text-gray-400" />
            <span className="text-gray-700">
              {statusFilter === "all" ? "All Status" : STATUS_LABELS[statusFilter as OrderStatus]}
            </span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          {showFilterDropdown && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowFilterDropdown(false)} />
              <div className="absolute right-0 top-12 bg-white rounded-xl border border-gray-200 shadow-lg z-20 py-1 min-w-[160px] animate-fade-in">
                <button
                  onClick={() => { setStatusFilter("all"); setShowFilterDropdown(false); }}
                  className={cn(
                    "w-full text-left px-4 py-2 text-sm hover:bg-gray-50",
                    statusFilter === "all" && "text-purple-600 font-medium bg-purple-50"
                  )}
                >
                  All Status
                </button>
                {ORDER_STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => { setStatusFilter(s); setShowFilterDropdown(false); }}
                    className={cn(
                      "w-full text-left px-4 py-2 text-sm hover:bg-gray-50",
                      statusFilter === s && "text-purple-600 font-medium bg-purple-50"
                    )}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Sort Toggle */}
        <button
          onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 text-sm hover:border-gray-400 transition-colors bg-white"
        >
          <ArrowUpDown size={16} className="text-gray-400" />
          <span className="text-gray-700">{sortOrder === "desc" ? "Newest" : "Oldest"}</span>
        </button>
      </div>

      {/* Orders Table */}
      {loading ? (
        <Card className="p-8 animate-pulse">
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="h-4 bg-gray-200 rounded w-24" />
                <div className="h-4 bg-gray-200 rounded w-32" />
                <div className="h-4 bg-gray-200 rounded w-20" />
                <div className="h-4 bg-gray-200 rounded w-16" />
              </div>
            ))}
          </div>
        </Card>
      ) : orders.length === 0 ? (
        <Card className="p-12 text-center">
          <ClipboardList size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="font-semibold text-gray-900 mb-1">No orders found</h3>
          <p className="text-sm text-gray-500">
            {search || statusFilter !== "all"
              ? "Try adjusting your filters"
              : "Orders will appear here when customers place them"}
          </p>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Order</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Customer</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Products</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Total</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Payment</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Delivery</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Date</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-mono font-medium text-gray-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{order.customerName}</p>
                        <p className="text-xs text-gray-500">{order.customerPhone}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {order.items.map((i) => `${i.product.name} x${i.quantity}`).join(", ")}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {formatCurrency(order.totalPrice)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 capitalize">
                        {order.paymentMethod.replace("_", " ")}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 capitalize">
                        {order.deliveryOption}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={STATUS_COLORS[order.status as OrderStatus] || ""}>
                          {STATUS_LABELS[order.status as OrderStatus] || order.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                            title="View detail"
                          >
                            <Eye size={16} />
                          </button>
                          {statusActions[order.status] && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateStatus(order.id, statusActions[order.status].next)}
                              loading={updatingId === order.id}
                              className="text-xs"
                            >
                              {statusActions[order.status].label}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {orders.map((order) => (
              <Card key={order.id} className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono text-sm font-medium text-gray-900">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(order.createdAt)}</p>
                  </div>
                  <Badge className={STATUS_COLORS[order.status as OrderStatus] || ""}>
                    {STATUS_LABELS[order.status as OrderStatus] || order.status}
                  </Badge>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Customer</span>
                    <span className="text-gray-900 font-medium">{order.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Products</span>
                    <span className="text-gray-900 text-right max-w-[60%] truncate">
                      {order.items.map((i) => `${i.product.name} x${i.quantity}`).join(", ")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total</span>
                    <span className="font-bold gradient-text">{formatCurrency(order.totalPrice)}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedOrder(order)}
                    className="flex-1"
                  >
                    <Eye size={14} />
                    Detail
                  </Button>
                  {statusActions[order.status] && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus(order.id, statusActions[order.status].next)}
                      loading={updatingId === order.id}
                      className="flex-1"
                    >
                      {statusActions[order.status].label}
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={(status) => updateStatus(selectedOrder.id, status)}
          updating={updatingId === selectedOrder.id}
        />
      )}
    </div>
  );
}

function OrderDetailModal({
  order,
  onClose,
  onUpdateStatus,
  updating,
}: {
  order: Order;
  onClose: () => void;
  onUpdateStatus: (status: string) => void;
  updating: boolean;
}) {
  const action = statusActions[order.status];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between rounded-t-2xl">
          <div>
            <h3 className="font-bold text-gray-900">{order.orderNumber}</h3>
            <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Status</span>
            <Badge className={STATUS_COLORS[order.status as OrderStatus] || ""}>
              {STATUS_LABELS[order.status as OrderStatus] || order.status}
            </Badge>
          </div>

          {/* Customer Info */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Customer</h4>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Name</span>
                <span className="text-gray-900">{order.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Phone</span>
                <span className="text-gray-900">{order.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery</span>
                <span className="text-gray-900 capitalize">{order.deliveryOption}</span>
              </div>
              {order.deliveryOption !== "pickup" && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Address</span>
                  <span className="text-gray-900 text-right max-w-[60%]">{order.address}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Payment</span>
                <span className="text-gray-900 capitalize">{order.paymentMethod.replace("_", " ")}</span>
              </div>
            </div>
          </div>

          {/* Items */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Items</h4>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {item.product.name} x{item.quantity}
                  </span>
                  <span className="font-medium text-gray-900">{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
              <div className="border-t border-gray-200 pt-2 flex justify-between">
                <span className="font-semibold">Total</span>
                <span className="font-bold gradient-text text-lg">{formatCurrency(order.totalPrice)}</span>
              </div>
            </div>
          </div>

          {order.notes && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-1">Notes</h4>
              <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3">{order.notes}</p>
            </div>
          )}

          {/* Payment Proof */}
          {order.paymentProofUrl && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Payment Proof</h4>
              <a href={order.paymentProofUrl} target="_blank" rel="noopener noreferrer">
                <img
                  src={order.paymentProofUrl}
                  alt="Payment proof"
                  className="w-full max-h-64 object-contain rounded-xl border border-gray-200 bg-gray-50 cursor-pointer hover:opacity-90 transition-opacity"
                />
              </a>
              <p className="text-xs text-gray-400 mt-1">Click image to open full size</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="border-t border-gray-200 pt-4 space-y-2">
            {action && (
              <Button onClick={() => onUpdateStatus(action.next)} loading={updating} className="w-full">
                <action.icon size={16} />
                {action.label}
              </Button>
            )}
            {order.status === "delivered" && (
              <div className="text-center py-3">
                <CheckCircle size={24} className="mx-auto text-green-500 mb-1" />
                <p className="text-sm text-green-600 font-medium">Order completed</p>
              </div>
            )}

            {/* Quick Status Buttons */}
            {order.status !== "delivered" && (
              <div className="flex flex-wrap gap-2">
                {ORDER_STATUSES.map((s) => {
                  if (s === order.status) return null;
                  return (
                    <button
                      key={s}
                      onClick={() => onUpdateStatus(s)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      Set to {STATUS_LABELS[s]}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
