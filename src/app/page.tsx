import { CartProvider } from "@/components/CartContext";
import { OrderForm } from "@/components/OrderForm";
import { PageTracker } from "@/components/PageTracker";
import { ProductSection } from "@/components/ProductSection";
import { SocialProof } from "@/components/SocialProof";
import {
  Benefits, DeliveryInfo, Faq, Footer, GiftWholesale, Header, Hero, Reviews, StickyBar, TopBar, TrustBadges, WhyUs,
} from "@/components/Sections";
import { ALL_PRODUCTS } from "@/lib/products";
import { FAQS } from "@/lib/content";
import { SITE } from "@/lib/site";

function JsonLd() {
  const products = ALL_PRODUCTS.map((p) => ({
    "@type": "Product",
    name: `${p.name} (${p.nameEn})`,
    image: `${SITE.url}${p.image}`,
    description: p.description,
    brand: { "@type": "Brand", name: SITE.brandEn },
    countryOfOrigin: p.origin,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "BDT",
      lowPrice: Math.min(...p.packs.map((k) => k.price)),
      highPrice: Math.max(...p.packs.map((k) => k.price)),
      offerCount: p.packs.length,
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
    },
  }));
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: products.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Store",
      name: SITE.brand,
      telephone: SITE.hotline,
      address: { "@type": "PostalAddress", streetAddress: SITE.address, addressCountry: "BD" },
      url: SITE.url,
    },
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export default function Home() {
  return (
    <CartProvider>
      <JsonLd />
      <PageTracker />
      <TopBar />
      <Header />
      <main>
        <Hero />
        <TrustBadges />
        <ProductSection />
        <WhyUs />
        <Benefits />
        <Reviews />
        <DeliveryInfo />
        <GiftWholesale />
        <OrderForm />
        <Faq />
      </main>
      <Footer />
      <StickyBar />
      <SocialProof />
    </CartProvider>
  );
}
