import type { Metadata } from "next";
import { Suspense } from "react";
import { ThankYou } from "./ThankYou";

export const metadata: Metadata = {
  title: "অর্ডার সফল হয়েছে",
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="min-h-dvh bg-cream px-4 py-10">
      <Suspense fallback={<p className="text-center">লোড হচ্ছে…</p>}>
        <ThankYou />
      </Suspense>
    </main>
  );
}
