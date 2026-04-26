import {
  ShoppingCart,
  CreditCard,
  Truck,
  BarChart3,
  FileText,
  Link2,
} from "lucide-react";

const features = [
  {
    icon: <ShoppingCart size={24} />,
    title: "Product Catalog",
    description:
      "Manage your products with images, prices, and availability status. Easy CRUD operations.",
  },
  {
    icon: <CreditCard size={24} />,
    title: "Payment Management",
    description:
      "Support bank transfer and QRIS payments. Configure your payment methods easily.",
  },
  {
    icon: <Truck size={24} />,
    title: "Delivery Tracking",
    description:
      "Track orders from processing to delivery. Customers can follow their order status.",
  },
  {
    icon: <BarChart3 size={24} />,
    title: "Business Dashboard",
    description:
      "Real-time overview of orders, revenue, and business performance at a glance.",
  },
  {
    icon: <FileText size={24} />,
    title: "PDF Export",
    description:
      "Export orders list as PDF for record keeping and accounting purposes.",
  },
  {
    icon: <Link2 size={24} />,
    title: "Shareable Order Link",
    description:
      "Get a unique order page link to share with your WhatsApp customers.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Everything You <span className="gradient-text">Need</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            All the tools to manage your WhatsApp business orders in one simple platform.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative rounded-2xl border border-gray-200 p-6 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-subtle flex items-center justify-center text-purple-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
