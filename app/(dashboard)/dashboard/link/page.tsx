"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link2, Copy, Check, ExternalLink, MessageCircle, QrCode } from "lucide-react";

export default function LinkPage() {
  const [slug, setSlug] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBusiness() {
      try {
        const res = await fetch("/api/business/me");
        if (res.ok) {
          const data = await res.json();
          setSlug(data.slug);
          setBusinessName(data.name);
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchBusiness();
  }, []);

  const orderUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/order/${slug}`
      : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const input = document.createElement("input");
      input.value = orderUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappAutoReply = `Thank you for contacting ${businessName}! 🙏\n\nTo place an order, please visit our order page:\n${orderUrl}\n\nSelect your items, fill in your details, and submit your order. We'll process it right away!`;

  const handleCopyAutoReply = async () => {
    try {
      await navigator.clipboard.writeText(whatsappAutoReply);
    } catch {
      /* ignore */
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
        <div className="h-40 bg-gray-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Order Link</h1>
        <p className="text-gray-500 mt-1">
          Share this link with your WhatsApp customers to receive orders
        </p>
      </div>

      {/* Main Link Card */}
      <Card className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-primary opacity-5 rounded-full -translate-y-8 translate-x-8" />

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
            <Link2 size={24} className="text-purple-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Your Order Page</h2>
            <p className="text-sm text-gray-500">Customers can order directly from this link</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
            <p className="text-sm font-mono text-gray-700 truncate">{orderUrl}</p>
          </div>
          <Button onClick={handleCopy} variant={copied ? "secondary" : "primary"}>
            {copied ? (
              <>
                <Check size={16} />
                Copied!
              </>
            ) : (
              <>
                <Copy size={16} />
                Copy
              </>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
            <ExternalLink size={14} />
            Open in new tab
          </a>
        </div>
      </Card>

      {/* WhatsApp Auto Reply Template */}
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
            <MessageCircle size={24} className="text-green-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">WhatsApp Auto Reply</h2>
            <p className="text-sm text-gray-500">Use this as your WhatsApp auto-reply message</p>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
          <p className="text-sm text-gray-700 whitespace-pre-line">{whatsappAutoReply}</p>
        </div>

        <Button variant="outline" onClick={handleCopyAutoReply}>
          <Copy size={16} />
          Copy Message
        </Button>
      </Card>

      {/* How to Use */}
      <Card>
        <h2 className="font-semibold text-gray-900 mb-4">How to Use</h2>
        <div className="space-y-4">
          {[
            {
              step: 1,
              title: "Copy the order link above",
              desc: "Click the copy button to copy your unique order page URL.",
            },
            {
              step: 2,
              title: "Set up WhatsApp auto-reply",
              desc: "Use the auto-reply template above or customize it. Include the order link.",
            },
            {
              step: 3,
              title: "Receive orders automatically",
              desc: "When customers visit the link, they can browse your catalog and place orders.",
            },
            {
              step: 4,
              title: "Manage orders from dashboard",
              desc: "View, update status, and track all incoming orders from your dashboard.",
            },
          ].map((item) => (
            <div key={item.step} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-sm font-bold text-purple-600 shrink-0">
                {item.step}
              </div>
              <div>
                <p className="font-medium text-gray-900 text-sm">{item.title}</p>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
