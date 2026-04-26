"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  CreditCard,
  QrCode,
  Trash2,
  Pencil,
  X,
  Building2,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageUpload } from "@/components/ui/image-upload";

interface PaymentMethod {
  id: string;
  type: string;
  bankName: string | null;
  accountNumber: string | null;
  accountHolder: string | null;
  qrisImageUrl: string | null;
  isActive: boolean;
}

export default function PaymentsPage() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editMethod, setEditMethod] = useState<PaymentMethod | null>(null);

  const fetchMethods = useCallback(async () => {
    try {
      const res = await fetch("/api/payment-methods");
      const data = await res.json();
      setMethods(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMethods();
  }, [fetchMethods]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this payment method?")) return;
    try {
      await fetch(`/api/payment-methods?id=${id}`, { method: "DELETE" });
      fetchMethods();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleToggle = async (method: PaymentMethod) => {
    try {
      await fetch("/api/payment-methods", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: method.id, isActive: !method.isActive }),
      });
      fetchMethods();
    } catch (err) {
      console.error("Toggle error:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Settings</h1>
          <p className="text-gray-500 mt-1">
            Configure payment methods displayed on your order page
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus size={16} />
          Add Method
        </Button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white rounded-2xl border p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : methods.length === 0 ? (
        <Card className="p-12 text-center">
          <CreditCard size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="font-semibold text-gray-900 mb-1">No payment methods</h3>
          <p className="text-sm text-gray-500 mb-4">
            Add bank transfer or QRIS payment methods for your customers
          </p>
          <Button onClick={() => setShowForm(true)}>
            <Plus size={16} />
            Add Payment Method
          </Button>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {methods.map((method) => (
            <Card key={method.id} hover>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      method.type === "bank_transfer"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-purple-50 text-purple-600"
                    )}
                  >
                    {method.type === "bank_transfer" ? (
                      <Building2 size={20} />
                    ) : (
                      <QrCode size={20} />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 capitalize">
                      {method.type.replace("_", " ")}
                    </h3>
                    <Badge variant={method.isActive ? "success" : "default"}>
                      {method.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>

              {method.type === "bank_transfer" && (
                <div className="space-y-1 text-sm mb-4">
                  <p className="text-gray-600">
                    <span className="text-gray-500">Bank:</span> {method.bankName || "-"}
                  </p>
                  <p className="text-gray-600">
                    <span className="text-gray-500">Account:</span> {method.accountNumber || "-"}
                  </p>
                  <p className="text-gray-600">
                    <span className="text-gray-500">Holder:</span> {method.accountHolder || "-"}
                  </p>
                </div>
              )}

              {method.type === "qris" && (
                <div className="mb-4">
                  {method.qrisImageUrl ? (
                    <img
                      src={method.qrisImageUrl}
                      alt="QRIS Code"
                      className="w-full h-32 object-contain rounded-xl bg-gray-50"
                    />
                  ) : (
                    <p className="text-sm text-gray-500">No QRIS image uploaded</p>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 border-t border-gray-100 pt-3">
                <button
                  onClick={() => handleToggle(method)}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                >
                  {method.isActive ? (
                    <ToggleRight size={18} className="text-green-500" />
                  ) : (
                    <ToggleLeft size={18} />
                  )}
                </button>
                <button
                  onClick={() => {
                    setEditMethod(method);
                    setShowForm(true);
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => handleDelete(method.id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <PaymentMethodForm
          method={editMethod}
          onClose={() => {
            setShowForm(false);
            setEditMethod(null);
          }}
          onSaved={() => {
            setShowForm(false);
            setEditMethod(null);
            fetchMethods();
          }}
        />
      )}
    </div>
  );
}

function PaymentMethodForm({
  method,
  onClose,
  onSaved,
}: {
  method: PaymentMethod | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = !!method;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [type, setType] = useState(method?.type || "bank_transfer");
  const [bankName, setBankName] = useState(method?.bankName || "");
  const [accountNumber, setAccountNumber] = useState(method?.accountNumber || "");
  const [accountHolder, setAccountHolder] = useState(method?.accountHolder || "");
  const [qrisImageUrl, setQrisImageUrl] = useState<string | null>(method?.qrisImageUrl || null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...(isEdit ? { id: method.id } : {}),
        type,
        bankName: type === "bank_transfer" ? bankName : null,
        accountNumber: type === "bank_transfer" ? accountNumber : null,
        accountHolder: type === "bank_transfer" ? accountHolder : null,
        qrisImageUrl: type === "qris" ? qrisImageUrl : null,
      };

      const res = await fetch("/api/payment-methods", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to save");
        return;
      }

      onSaved();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">
            {isEdit ? "Edit Payment Method" : "Add Payment Method"}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setType("bank_transfer")}
                  className={cn(
                    "p-4 rounded-xl border-2 text-left transition-all",
                    type === "bank_transfer"
                      ? "border-purple-500 bg-purple-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <Building2
                    size={20}
                    className={type === "bank_transfer" ? "text-purple-600" : "text-gray-400"}
                  />
                  <p className="font-medium mt-2 text-sm">Bank Transfer</p>
                </button>
                <button
                  type="button"
                  onClick={() => setType("qris")}
                  className={cn(
                    "p-4 rounded-xl border-2 text-left transition-all",
                    type === "qris"
                      ? "border-purple-500 bg-purple-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <QrCode
                    size={20}
                    className={type === "qris" ? "text-purple-600" : "text-gray-400"}
                  />
                  <p className="font-medium mt-2 text-sm">QRIS</p>
                </button>
              </div>
            </div>
          )}

          {type === "bank_transfer" && (
            <>
              <Input
                label="Bank Name"
                placeholder="e.g., BCA, BNI, Mandiri"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                required
              />
              <Input
                label="Account Number"
                placeholder="Your account number"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                required
              />
              <Input
                label="Account Holder Name"
                placeholder="Name on the account"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                required
              />
            </>
          )}

          {type === "qris" && (
            <ImageUpload
              label="QRIS Image"
              value={qrisImageUrl}
              onChange={setQrisImageUrl}
              hint="Upload your QRIS code image (PNG, JPG up to 2MB)"
            />
          )}

          <div className="flex gap-3 pt-2">
            <Button variant="outline" type="button" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" loading={loading} className="flex-1">
              {isEdit ? "Save Changes" : "Add Method"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
