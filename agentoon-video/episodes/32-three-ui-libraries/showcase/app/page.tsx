import ContactLinks from "@/components/contact-links";

export default function Home() {
  return (
    <main className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
        <span className="font-semibold tracking-tight">Northwind Studio</span>
        <div className="flex gap-5 text-sm text-neutral-600"><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></div>
      </nav>
      <section className="px-6 py-20 max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight">We design calm, useful websites.</h1>
        <p className="mt-4 text-neutral-600">A small studio for portfolios, landing pages and product sites.</p>
        <a href="#contact" className="inline-block mt-8 px-5 py-3 rounded-lg bg-black text-white text-sm">Start a project</a>
      </section>
      <section id="work" className="px-6 pb-20 max-w-5xl mx-auto grid gap-4 md:grid-cols-3">
        {["Brand sites", "Product pages", "Portfolios"].map((t) => (
          <div key={t} className="rounded-xl border border-neutral-200 bg-white p-6"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-neutral-600">Clear layouts and fast pages.</p></div>
        ))}
      </section>
      <ContactLinks />
    </main>
  );
}
