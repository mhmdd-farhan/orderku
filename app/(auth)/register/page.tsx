"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, ArrowRight, ArrowLeft, Building2, Phone, Image, CreditCard } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";

const steps = [
  { title: "Business Info", icon: Building2 },
  { title: "Contact", icon: Phone },
  { title: "Branding", icon: Image },
  { title: "Plan", icon: CreditCard },
];

export default function RegisterPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    businessName: "",
    ownerName: "",
    address: "",
    whatsapp: "",
    email: "",
    password: "",
    plan: "basic",
    logoUrl: "",
  });

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const validateStep = () => {
    switch (currentStep) {
      case 0:
        if (!formData.businessName || !formData.ownerName || !formData.address) {
          setError("Please fill in all fields");
          return false;
        }
        break;
      case 1:
        if (!formData.whatsapp || !formData.email || !formData.password) {
          setError("Please fill in all fields");
          return false;
        }
        if (formData.password.length < 6) {
          setError("Password must be at least 6 characters");
          return false;
        }
        break;
    }
    return true;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setError("");
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setError("");
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }

      router.push("/login?registered=true");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dark flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full blur-[128px]" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500 rounded-full blur-[128px]" />
      </div>

      <div className="relative w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <span className="text-white font-bold">OK</span>
            </div>
            <span className="font-bold text-2xl text-white">OrderKu</span>
          </Link>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                  index < currentStep
                    ? "bg-green-500 text-white"
                    : index === currentStep
                    ? "bg-gradient-primary text-white shadow-lg shadow-purple-500/30"
                    : "bg-white/10 text-gray-400"
                }`}
              >
                {index < currentStep ? (
                  <Check size={16} />
                ) : (
                  <step.icon size={16} />
                )}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-8 sm:w-12 h-0.5 mx-1 transition-colors duration-300 ${
                    index < currentStep ? "bg-green-500" : "bg-white/10"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl p-8 shadow-2xl animate-fade-in">
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {steps[currentStep].title}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Step {currentStep + 1} of {steps.length}
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Step 1: Business Info */}
          {currentStep === 0 && (
            <div className="space-y-4">
              <Input
                label="Business Name"
                placeholder="e.g., Toko Ayam Geprek"
                value={formData.businessName}
                onChange={(e) => updateField("businessName", e.target.value)}
              />
              <Input
                label="Owner Name"
                placeholder="Your full name"
                value={formData.ownerName}
                onChange={(e) => updateField("ownerName", e.target.value)}
              />
              <Textarea
                label="Business Address"
                placeholder="Full business address"
                value={formData.address}
                onChange={(e) => updateField("address", e.target.value)}
              />
            </div>
          )}

          {/* Step 2: Contact */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <Input
                label="WhatsApp Number"
                placeholder="e.g., 6281234567890"
                value={formData.whatsapp}
                onChange={(e) => updateField("whatsapp", e.target.value)}
              />
              <Input
                label="Email"
                type="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Min. 6 characters"
                value={formData.password}
                onChange={(e) => updateField("password", e.target.value)}
              />
            </div>
          )}

          {/* Step 3: Branding */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <ImageUpload
                label="Business Logo (Optional)"
                value={formData.logoUrl || null}
                onChange={(url) => updateField("logoUrl", url || "")}
              />
              <p className="text-sm text-gray-500">
                You can always update your logo later from the dashboard settings.
              </p>
            </div>
          )}

          {/* Step 4: Plan */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="border-2 border-purple-500 rounded-2xl p-6 bg-purple-50/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">Basic Plan</h3>
                  <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center">
                    <Check size={12} className="text-white" />
                  </div>
                </div>
                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-sm text-gray-500">Rp</span>
                  <span className="text-3xl font-bold gradient-text">50,000</span>
                  <span className="text-gray-500">/ month</span>
                </div>
                <p className="text-sm text-green-600 font-medium mb-4">
                  Includes 3-day free trial
                </p>
                <ul className="space-y-2">
                  {["Unlimited orders", "Product catalog", "Order tracking", "PDF export"].map(
                    (f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                        <Check size={14} className="text-purple-500" />
                        {f}
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-8">
            {currentStep > 0 && (
              <Button variant="outline" onClick={prevStep} className="flex-1">
                <ArrowLeft size={16} />
                Back
              </Button>
            )}
            {currentStep < steps.length - 1 ? (
              <Button onClick={nextStep} className="flex-1">
                Next
                <ArrowRight size={16} />
              </Button>
            ) : (
              <Button onClick={handleSubmit} loading={loading} className="flex-1">
                Create Account
              </Button>
            )}
          </div>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="text-purple-600 font-medium hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
