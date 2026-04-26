"use client";

import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate, ORDER_STATUSES, STATUS_LABELS } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Package, Check, MapPin, Truck, CheckCircle, Clock } from "lucide-react";

const statusIcons = {
  processing: Clock,
  paid: Check,
  packing: Package,
  on_delivery: Truck,
  delivered: CheckCircle,
};

interface OrderData {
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
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    subtotal: number;
    product: { name: string };
  }>;
  business: {
    name: string;
    slug: string;
    address: string;
  };
}

export default function TrackOrderPage({
  params,
}: {
  params: { slug: string; orderId: string };
}) {
  const { orderId } = params;
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/public/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
      }
    } catch (err) {
      console.error("Fetch order error:", err);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md text-center p-8">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-500">The order you&apos;re looking for doesn&apos;t exist.</p>
        </Card>
      </div>
    );
  }

  const currentStatusIndex = ORDER_STATUSES.indexOf(
    order.status as (typeof ORDER_STATUSES)[number]
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-primary text-white py-8 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-1">Order Tracking</h1>
          <p className="text-white/80 text-sm">{order.business.name}</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4 -mt-4">
        {/* Order Number Card */}
        <Card className="text-center">
          <p className="text-sm text-gray-500">Order Number</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{order.orderNumber}</p>
          <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
        </Card>

        {/* Status Timeline */}
        <Card>
          <h3 className="font-semibold text-gray-900 mb-6">Order Status</h3>
          <div className="space-y-0">
            {ORDER_STATUSES.map((status, index) => {
              const Icon = statusIcons[status];
              const isCompleted = index <= currentStatusIndex;
              const isCurrent = index === currentStatusIndex;
              const isLast = index === ORDER_STATUSES.length - 1;

              return (
                <div key={status} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all",
                        isCurrent
                          ? "bg-gradient-primary text-white shadow-lg shadow-purple-500/30"
                          : isCompleted
                          ? "bg-green-500 text-white"
                          : "bg-gray-100 text-gray-400"
                      )}
                    >
                      <Icon size={18} />
                    </div>
                    {!isLast && (
                      <div
                        className={cn(
                          "w-0.5 h-8 transition-colors",
                          isCompleted && index < currentStatusIndex
                            ? "bg-green-500"
                            : "bg-gray-200"
                        )}
                      />
                    )}
                  </div>
                  <div className={cn("pb-6", isLast && "pb-0")}>
                    <p
                      className={cn(
                        "font-medium",
                        isCurrent
                          ? "text-purple-600"
                          : isCompleted
                          ? "text-gray-900"
                          : "text-gray-400"
                      )}
                    >
                      {STATUS_LABELS[status]}
                    </p>
                    {isCurrent && (
                      <p className="text-xs text-purple-500 mt-0.5">Current status</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Order Details */}
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Order Details</h3>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.product.name} x{item.quantity}
                </span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
            ))}
            <div className="border-t border-gray-200 pt-3 flex justify-between">
              <span className="font-semibold text-gray-900">Total</span>
              <span className="text-lg font-bold gradient-text">
                {formatCurrency(order.totalPrice)}
              </span>
            </div>
          </div>
        </Card>

        {/* Delivery Info */}
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Delivery Info</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Customer</span>
              <span className="text-gray-900 font-medium">{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Delivery</span>
              <span className="text-gray-900 font-medium">
                {order.deliveryOption === "pickup" ? "Pickup at store" : "Maxim Delivery"}
              </span>
            </div>
            {order.deliveryOption !== "pickup" && (
              <div className="flex justify-between">
                <span className="text-gray-500">Address</span>
                <span className="text-gray-900 font-medium text-right max-w-[60%]">
                  <MapPin size={12} className="inline mr-1" />
                  {order.address}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Payment</span>
              <span className="text-gray-900 font-medium">
                {order.paymentMethod === "bank_transfer" ? "Bank Transfer" : "QRIS"}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
