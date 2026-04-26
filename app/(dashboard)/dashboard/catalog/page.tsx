"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductForm } from "@/components/dashboard/product-form";
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, ShoppingBag, ToggleLeft, ToggleRight, ImageIcon } from "lucide-react";
import type { Product } from "@/types";

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      await fetch(`/api/products?id=${id}`, { method: "DELETE" });
      fetchProducts();
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  const handleToggle = async (product: Product) => {
    try {
      await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id, available: !product.available }),
      });
      fetchProducts();
    } catch (err) {
      console.error("Failed to toggle:", err);
    }
  };

  const handleSaved = () => {
    setShowForm(false);
    setEditProduct(null);
    fetchProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Catalog</h1>
          <p className="text-gray-500 mt-1">Manage your products and menu items</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus size={16} />
          Add Product
        </Button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
              <div className="h-6 bg-gray-200 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card className="p-12 text-center">
          <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="font-semibold text-gray-900 mb-1">No products yet</h3>
          <p className="text-sm text-gray-500 mb-4">
            Add your first product to start receiving orders
          </p>
          <Button onClick={() => setShowForm(true)}>
            <Plus size={16} />
            Add Product
          </Button>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <Card key={product.id} hover className="relative">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-36 object-cover rounded-xl mb-3"
                />
              ) : (
                <div className="w-full h-36 bg-gray-100 rounded-xl mb-3 flex items-center justify-center">
                  <ImageIcon size={32} className="text-gray-300" />
                </div>
              )}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
                  {product.description && (
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {product.description}
                    </p>
                  )}
                </div>
                <Badge variant={product.available ? "success" : "default"}>
                  {product.available ? "Active" : "Inactive"}
                </Badge>
              </div>

              <p className="text-xl font-bold gradient-text mb-4">
                {formatCurrency(product.price)}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggle(product)}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                  title={product.available ? "Disable" : "Enable"}
                >
                  {product.available ? <ToggleRight size={18} className="text-green-500" /> : <ToggleLeft size={18} />}
                </button>
                <button
                  onClick={() => {
                    setEditProduct(product);
                    setShowForm(true);
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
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
        <ProductForm
          product={editProduct}
          onClose={() => {
            setShowForm(false);
            setEditProduct(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
