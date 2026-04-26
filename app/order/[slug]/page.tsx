"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import {
  ShoppingBag,
  Plus,
  Minus,
  MapPin,
  Truck,
  CreditCard,
  ArrowRight,
  Check,
  Store,
  QrCode,
  Building2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageUpload } from "@/components/ui/image-upload";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
}

interface PaymentMethodInfo {
  id: string;
  type: string;
  bankName: string | null;
  accountNumber: string | null;
  accountHolder: string | null;
  qrisImageUrl: string | null;
  isActive: boolean;
}

interface Business {
  name: string;
  slug: string;
  address: string;
  whatsapp: string;
  logoUrl: string | null;
  paymentMethods: PaymentMethodInfo[];
}

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export default function OrderPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [business, setBusiness] = useState<Business | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [step, setStep] = useState(0); // 0=products, 1=details, 2=summary
  const [submitting, setSubmitting] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryOption, setDeliveryOption] = useState("pickup");
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");
  const [notes, setNotes] = useState("");
  const [paymentProofUrl, setPaymentProofUrl] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/public/business/${slug}`);
      if (!res.ok) {
        setNotFound(true);
        return;
      }
      const data = await res.json();
      setBusiness(data.business);
      setProducts(data.products);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        { productId: product.id, name: product.name, price: product.price, quantity: 1 },
      ];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.max(0, i.quantity + delta) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessSlug: slug,
          customerName,
          customerPhone,
          address: deliveryOption === "pickup" ? business?.address || "Pickup" : address,
          deliveryOption,
          paymentMethod,
          notes,
          paymentProofUrl: paymentProofUrl || undefined,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      if (!res.ok) return;

      const order = await res.json();

      // Build WhatsApp message
      const itemsList = cart
        .map((i) => `- ${i.name} x${i.quantity} = ${formatCurrency(i.price * i.quantity)}`)
        .join("\n");

      const message = encodeURIComponent(
        `Hello, I have completed payment.\n\nOrder Details:\nOrder: ${order.orderNumber}\nName: ${customerName}\nAddress: ${deliveryOption === "pickup" ? "Pickup at store" : address}\nProducts:\n${itemsList}\nTotal: ${formatCurrency(total)}\n\nPlease confirm my payment.`
      );

      const waNumber = business?.whatsapp?.replace(/\D/g, "");
      window.open(`https://wa.me/${waNumber}?text=${message}`, "_blank");

      // Redirect to tracking page
      window.location.href = `/order/${slug}/track/${order.id}`;
    } catch (err) {
      console.error("Order failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md text-center p-8">
          <Store size={48} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Business Not Found</h2>
          <p className="text-gray-500">The business you&apos;re looking for doesn&apos;t exist.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-primary text-white py-8 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-1">{business?.name}</h1>
          <p className="text-white/80 text-sm flex items-center justify-center gap-1">
            <MapPin size={14} />
            {business?.address}
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="max-w-2xl mx-auto px-4 -mt-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            {["Products", "Details", "Summary"].map((label, i) => (
              <div key={i} className="flex items-center">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all",
                    i <= step
                      ? "bg-gradient-primary text-white"
                      : "bg-gray-100 text-gray-400"
                  )}
                >
                  {i < step ? <Check size={14} /> : i + 1}
                </div>
                <span className={cn("ml-2 text-sm hidden sm:inline", i <= step ? "text-gray-900 font-medium" : "text-gray-400")}>
                  {label}
                </span>
                {i < 2 && <div className={cn("w-8 sm:w-16 h-0.5 mx-2", i < step ? "bg-purple-500" : "bg-gray-200")} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Step 0: Products */}
        {step === 0 && (
          <>
            <h2 className="font-semibold text-gray-900">Select Products</h2>
            {products.length === 0 ? (
              <Card className="p-8 text-center">
                <ShoppingBag size={40} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">No products available</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {products.map((product) => {
                  const cartItem = cart.find((i) => i.productId === product.id);
                  return (
                    <Card key={product.id} className="flex items-center gap-4">
                      {product.imageUrl && (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900">{product.name}</h3>
                        {product.description && (
                          <p className="text-sm text-gray-500 truncate">{product.description}</p>
                        )}
                        <p className="text-sm font-semibold gradient-text mt-1">
                          {formatCurrency(product.price)}
                        </p>
                      </div>
                      {cartItem ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(product.id, -1)}
                            className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center font-semibold">{cartItem.quantity}</span>
                          <button
                            onClick={() => updateQuantity(product.id, 1)}
                            className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center hover:bg-purple-200 text-purple-600"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <Button size="sm" onClick={() => addToCart(product)}>
                          <Plus size={14} />
                          Add
                        </Button>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}

            {cart.length > 0 && (
              <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
                <div className="max-w-2xl mx-auto flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{cart.length} items</p>
                    <p className="font-bold text-gray-900">{formatCurrency(total)}</p>
                  </div>
                  <Button onClick={() => setStep(1)}>
                    Continue
                    <ArrowRight size={16} />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Step 1: Customer Details */}
        {step === 1 && (
          <>
            <h2 className="font-semibold text-gray-900">Your Details</h2>
            <Card className="space-y-4">
              <Input
                label="Full Name"
                placeholder="Your name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              <Input
                label="WhatsApp Number"
                placeholder="e.g., 6281234567890"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Option</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setDeliveryOption("pickup")}
                    className={cn(
                      "p-4 rounded-xl border-2 text-left transition-all",
                      deliveryOption === "pickup" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <Store size={20} className={deliveryOption === "pickup" ? "text-purple-600" : "text-gray-400"} />
                    <p className="font-medium mt-2 text-sm">Pickup</p>
                    <p className="text-xs text-gray-500">At store</p>
                  </button>
                  <button
                    onClick={() => setDeliveryOption("maxim")}
                    className={cn(
                      "p-4 rounded-xl border-2 text-left transition-all",
                      deliveryOption === "maxim" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <Truck size={20} className={deliveryOption === "maxim" ? "text-purple-600" : "text-gray-400"} />
                    <p className="font-medium mt-2 text-sm">Maxim Delivery</p>
                    <p className="text-xs text-gray-500">Delivered to you</p>
                  </button>
                </div>
              </div>

              {deliveryOption === "maxim" && (
                <Textarea
                  label="Delivery Address"
                  placeholder="Your full delivery address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setPaymentMethod("bank_transfer")}
                    className={cn(
                      "p-4 rounded-xl border-2 text-left transition-all",
                      paymentMethod === "bank_transfer" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <Building2 size={20} className={paymentMethod === "bank_transfer" ? "text-purple-600" : "text-gray-400"} />
                    <p className="font-medium mt-2 text-sm">Bank Transfer</p>
                  </button>
                  <button
                    onClick={() => setPaymentMethod("qris")}
                    className={cn(
                      "p-4 rounded-xl border-2 text-left transition-all",
                      paymentMethod === "qris" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <QrCode size={20} className={paymentMethod === "qris" ? "text-purple-600" : "text-gray-400"} />
                    <p className="font-medium mt-2 text-sm">QRIS</p>
                  </button>
                </div>
              </div>

              <Textarea
                label="Notes (Optional)"
                placeholder="Any special instructions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Card>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(0)} className="flex-1">
                Back
              </Button>
              <Button
                onClick={() => setStep(2)}
                className="flex-1"
                disabled={!customerName || !customerPhone || (deliveryOption === "maxim" && !address)}
              >
                Review Order
                <ArrowRight size={16} />
              </Button>
            </div>
          </>
        )}

        {/* Step 2: Summary */}
        {step === 2 && (
          <>
            <h2 className="font-semibold text-gray-900">Order Summary</h2>
            <Card className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Items</h3>
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">
                        {item.name} x{item.quantity}
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-200 mt-3 pt-3 flex items-center justify-between">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-lg font-bold gradient-text">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <DetailRow label="Name" value={customerName} />
                <DetailRow label="Phone" value={customerPhone} />
                <DetailRow label="Delivery" value={deliveryOption === "pickup" ? "Pickup at store" : "Maxim Delivery"} />
                {deliveryOption === "maxim" && <DetailRow label="Address" value={address} />}
                <DetailRow label="Payment" value={paymentMethod === "bank_transfer" ? "Bank Transfer" : "QRIS"} />
                {notes && <DetailRow label="Notes" value={notes} />}
              </div>
            </Card>

            {/* Payment Details from Business Config */}
            {(() => {
              const methods = business?.paymentMethods?.filter(
                (m) => m.type === paymentMethod
              ) || [];
              if (methods.length === 0) return null;
              return (
                <Card className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-900">
                    {paymentMethod === "bank_transfer" ? "Transfer to" : "Scan QRIS to Pay"}
                  </h3>
                  {methods.map((m) => (
                    <div key={m.id}>
                      {m.type === "bank_transfer" && (
                        <div className="bg-purple-50 rounded-xl p-4 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Bank</span>
                            <span className="font-semibold text-gray-900">{m.bankName}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Account Number</span>
                            <span className="font-mono font-semibold text-gray-900">{m.accountNumber}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Account Holder</span>
                            <span className="font-semibold text-gray-900">{m.accountHolder}</span>
                          </div>
                        </div>
                      )}
                      {m.type === "qris" && m.qrisImageUrl && (
                        <div className="flex flex-col items-center">
                          <img
                            src={m.qrisImageUrl}
                            alt="QRIS Code"
                            className="max-w-[240px] w-full rounded-xl border border-gray-200"
                          />
                          <p className="text-xs text-gray-400 mt-2">
                            Scan this QR code with your e-wallet or banking app
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Amount to pay</span>
                      <span className="font-bold gradient-text">{formatCurrency(total)}</span>
                    </div>
                  </div>
                </Card>
              );
            })()}

            <Card className="space-y-3">
              <h3 className="text-sm font-medium text-gray-500">Payment Proof (Optional)</h3>
              <p className="text-xs text-gray-400">
                Upload your transfer receipt or payment screenshot
              </p>
              <ImageUpload
                value={paymentProofUrl}
                onChange={setPaymentProofUrl}
                hint="Upload transfer receipt (PNG, JPG, WebP up to 2MB)"
              />
            </Card>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button onClick={handleSubmit} loading={submitting} className="flex-1">
                <CreditCard size={16} />
                Place Order
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-900 font-medium">{value}</span>
    </div>
  );
}
