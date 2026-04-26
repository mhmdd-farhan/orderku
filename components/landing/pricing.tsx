import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const features = [
  "Unlimited orders",
  "Product catalog management",
  "Order tracking",
  "Payment configuration",
  "PDF export",
  "Shareable order link",
  "Customer order page",
  "Dashboard analytics",
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Simple <span className="gradient-text">Pricing</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            One plan, everything included. Start with a free trial, no credit card required.
          </p>
        </div>

        <div className="max-w-md mx-auto">
          <div className="relative rounded-3xl bg-white border-2 border-purple-200 p-8 shadow-xl shadow-purple-500/10">
            {/* Badge */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <span className="bg-gradient-primary text-white text-sm font-semibold px-4 py-1.5 rounded-full">
                Most Popular
              </span>
            </div>

            <div className="text-center mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Basic Plan</h3>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-sm text-gray-500">Rp</span>
                <span className="text-5xl font-bold gradient-text">50,000</span>
                <span className="text-gray-500">/ month</span>
              </div>
              <p className="mt-3 text-sm text-green-600 font-medium bg-green-50 inline-block px-3 py-1 rounded-full">
                3-day free trial included
              </p>
            </div>

            <ul className="space-y-3 mb-8">
              {features.map((feature, index) => (
                <li key={index} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                    <Check size={12} className="text-purple-600" />
                  </div>
                  <span className="text-sm text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>

            <Link href="/register" className="block">
              <Button size="lg" className="w-full">
                Start Free Trial
              </Button>
            </Link>

            <p className="mt-4 text-xs text-center text-gray-500">
              No credit card required. Cancel anytime.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
