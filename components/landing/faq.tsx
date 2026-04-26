"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "How does the WhatsApp order flow work?",
    answer:
      "When a customer messages your WhatsApp business number, you share your unique order page link. The customer fills out the order form with their details, selects products, and submits. You then manage the order from your dashboard.",
  },
  {
    question: "What payment methods are supported?",
    answer:
      "Currently, we support Bank Transfer and QRIS payments. You configure your bank account details and QRIS image in the payment settings. Customers choose their preferred method when placing an order.",
  },
  {
    question: "How long is the free trial?",
    answer:
      "The free trial lasts 3 days. During this period, you have full access to all features. After the trial ends, you can subscribe to the Basic plan at Rp 50,000/month.",
  },
  {
    question: "Can I manage multiple businesses?",
    answer:
      "Currently, each account supports one business. If you need multiple businesses, you can create separate accounts with different email addresses.",
  },
  {
    question: "How do customers track their orders?",
    answer:
      "After placing an order, customers receive a tracking page link. They can see real-time status updates as you update the order from Processing to Delivered.",
  },
  {
    question: "Can I export my orders?",
    answer:
      "Yes! You can export your orders list as a PDF document, which includes order details like customer info, products, totals, and status for your records.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-gray-600">
            Got questions? We&apos;ve got answers.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="rounded-2xl border border-gray-200 overflow-hidden hover:border-purple-200 transition-colors"
            >
              <button
                className="w-full flex items-center justify-between p-5 text-left"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span className="font-medium text-gray-900 pr-4">{faq.question}</span>
                <ChevronDown
                  size={20}
                  className={cn(
                    "text-gray-400 shrink-0 transition-transform duration-200",
                    openIndex === index && "rotate-180"
                  )}
                />
              </button>
              <div
                className={cn(
                  "overflow-hidden transition-all duration-300",
                  openIndex === index ? "max-h-48 pb-5" : "max-h-0"
                )}
              >
                <p className="px-5 text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
