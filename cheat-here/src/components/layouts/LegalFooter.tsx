import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import PolicyModal from "../PolicyModal";

interface PolicyItem {
  key: "pricing" | "refund" | "cancellation" | "terms";
  label: string;
  title: string;
  body: string;
}

const policyItems: PolicyItem[] = [
  {
    key: "pricing",
    label: "Pricing & Credits",
    title: "Pricing & Credits",
    body: `CheatHere operates on a freemium model. Our AI Detector and Citation Generation tools are completely free to use.

Every new account receives 4,500 FREE AI Credits upon signup to test our advanced AI Text Humanizer.

Additional credits operate on a pay-as-you-go model (1 Credit = 1 Word processed):
• Starter Pack: R50 for 5,000 Credits.
• Midterm Pack: R100 for 12,000 Credits.
• Thesis Pack: R200 for 30,000 Credits.

No hidden fees. No monthly subscriptions.`,
  },
  {
    key: "refund",
    label: "Refund Policy",
    title: "Refund Policy",
    body: `Due to the immediate digital nature of our service, all purchases of AI Credits are final and non-refundable once any of the purchased credits have been utilized.

If you have purchased a credit pack by mistake and have not used any credits, you may request a full refund within 7 days of the transaction by contacting support.`,
  },
  {
    key: "cancellation",
    label: "Cancellation Policy",
    title: "Cancellation Policy",
    body: `Because CheatHere operates strictly on a prepaid, pay-as-you-go basis, there are no recurring subscription charges to cancel.

You may stop using the premium humanizer service at any time. If you wish to completely delete your account and clear your data, you can do so at any time via your Account Settings.`,
  },
  {
    key: "terms",
    label: "Terms of Service",
    title: "Terms of Service",
    body: `By utilizing CheatHere, you agree to our Terms of Service.

CheatHere is provided 'as is' for educational and drafting purposes. While our AI detection and formatting algorithms strive for high accuracy, they are not infallible and should be used as a supplementary tool alongside human verification.

CheatHere is not liable for academic penalties resulting from the misuse of this tool. These terms are governed by the laws of South Africa.`,
  },
];

export default function LegalFooter() {
  const [activePolicy, setActivePolicy] = useState<PolicyItem | null>(null);

  const currentYear = useMemo(() => new Date().getFullYear(), []);

  return (
    <>
      <footer className="border-t border-white/10 bg-[#060606] px-6 py-10 text-[#666666] lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-[#22c55e]">
              Legal & Billing
            </p>
            <p className="mt-2 text-sm text-[#8a8a8a]">
              Transparent policies for a premium student workflow.
            </p>
          </div>

          <nav aria-label="Legal links" className="flex flex-wrap items-center gap-3 sm:gap-5">
            {policyItems.map((item) => (
              <motion.button
                key={item.key}
                type="button"
                onClick={() => setActivePolicy(item)}
                whileHover={{ color: "#22c55e", y: -1 }}
                transition={{ duration: 0.15 }}
                className="text-sm transition-colors duration-200 hover:text-[#22c55e]"
              >
                {item.label}
              </motion.button>
            ))}
          </nav>
        </div>

        <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-3 border-t border-white/10 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[#4b4b4b]">© {currentYear} CheatHere. All rights reserved.</p>
          <p className="text-[#4b4b4b]">Built for students who want clarity, not confusion.</p>
        </div>
      </footer>

      <PolicyModal
        isOpen={Boolean(activePolicy)}
        onClose={() => setActivePolicy(null)}
        title={activePolicy?.title ?? "Policy"}
        body={activePolicy?.body ?? ""}
      />
    </>
  );
}
