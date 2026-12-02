import Link from "next/link";
import { Footer, Header, TopBar } from "./Sections";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <Header />
      <main className="section">
        <article className="container-x max-w-3xl rounded-2xl bg-white p-6 ring-1 ring-sand md:p-10 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-brand-dark [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          <Link href="/" className="text-sm font-semibold text-leaf-mid hover:underline">← হোম পেজ</Link>
          <h1 className="mt-3 text-3xl font-bold text-brand-dark">{title}</h1>
          {children}
        </article>
      </main>
      <Footer />
    </>
  );
}
