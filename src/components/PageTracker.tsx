"use client";

import { useEffect } from "react";
import { captureUtm, track } from "@/lib/track";
import { PRODUCTS } from "@/lib/products";

// ল্যান্ডিং পেজ খোলার সময় UTM সেভ ও ViewContent ইভেন্ট
export function PageTracker() {
  useEffect(() => {
    captureUtm();
    track("ViewContent", {
      content_type: "product",
      content_ids: PRODUCTS.map((p) => p.id),
      content_name: "খেজুর ল্যান্ডিং পেজ",
    });
  }, []);
  return null;
}
