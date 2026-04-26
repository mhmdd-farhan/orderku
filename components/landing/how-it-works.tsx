import { MessageCircle, ExternalLink, ClipboardList, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: <MessageCircle size={28} />,
    title: "Customer Messages You",
    description: "Customer chats your business WhatsApp number asking about your products.",
    color: "from-green-400 to-emerald-500",
  },
  {
    icon: <ExternalLink size={28} />,
    title: "Share Order Link",
    description: "WhatsApp auto-reply sends your unique order page link to the customer.",
    color: "from-purple-400 to-violet-500",
  },
  {
    icon: <ClipboardList size={28} />,
    title: "Customer Places Order",
    description: "Customer fills the order form, selects products, and chooses payment method.",
    color: "from-pink-400 to-rose-500",
  },
  {
    icon: <CheckCircle size={28} />,
    title: "Manage & Deliver",
    description: "You verify payment, update order status, and deliver to your customer.",
    color: "from-amber-400 to-orange-500",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Get your business up and running in minutes. Simple process, powerful results.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative group">
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-[2px] bg-gray-200" />
              )}
              <div className="relative bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white shrink-0`}>
                    {step.icon}
                  </div>
                  <span className="text-5xl font-bold text-gray-100 group-hover:text-purple-100 transition-colors">
                    {(index + 1).toString().padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-600">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
