import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageCircle, ShoppingBag, TrendingUp } from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-dark" />
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full blur-[128px]" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500 rounded-full blur-[128px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-500 rounded-full blur-[128px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 mb-6">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-sm text-gray-300">Now accepting businesses</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Automate Your{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
                WhatsApp Orders
              </span>
            </h1>

            <p className="text-lg text-gray-300 mb-8 max-w-lg">
              Receive orders, manage deliveries, and track order status
              automatically. The easiest way to run your business through
              WhatsApp.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Register Your Business
                  <ArrowRight size={18} />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" size="lg" className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10">
                  Learn More
                </Button>
              </a>
            </div>

            <div className="mt-10 flex items-center gap-6">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 border-2 border-[#1e1b4b] flex items-center justify-center"
                  >
                    <span className="text-[10px] font-bold text-white">{i}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-400">
                <span className="text-white font-semibold">100+</span> businesses
                already registered
              </p>
            </div>
          </div>

          {/* Right Content — Feature Cards */}
          <div className="hidden lg:grid grid-cols-2 gap-4 animate-slide-up">
            <div className="space-y-4">
              <FeatureCard
                icon={<MessageCircle className="text-purple-400" size={24} />}
                title="WhatsApp Integration"
                desc="Auto-reply with order link"
                className="mt-8"
              />
              <FeatureCard
                icon={<ShoppingBag className="text-pink-400" size={24} />}
                title="Order Management"
                desc="Track all orders in one place"
              />
            </div>
            <div className="space-y-4">
              <FeatureCard
                icon={<TrendingUp className="text-violet-400" size={24} />}
                title="Business Analytics"
                desc="Monitor your growth"
              />
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 animate-float">
                <div className="text-3xl font-bold text-white mb-1">50K</div>
                <div className="text-sm text-gray-400">IDR / month</div>
                <div className="mt-3 text-xs text-green-400 font-medium">
                  3-day free trial included
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 transition-all duration-300 ${className || ""}`}
    >
      <div className="mb-3">{icon}</div>
      <h3 className="text-white font-semibold mb-1">{title}</h3>
      <p className="text-sm text-gray-400">{desc}</p>
    </div>
  );
}
