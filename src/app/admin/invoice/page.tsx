import type { Metadata } from "next";
import { Suspense } from "react";
import { Invoice } from "./Invoice";

export const metadata: Metadata = { title: "ইনভয়েস", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8 text-center">লোড হচ্ছে…</p>}>
      <Invoice />
    </Suspense>
  );
}
