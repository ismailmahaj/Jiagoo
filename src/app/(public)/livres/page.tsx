import Link from "next/link";
import Image from "next/image";
import { BookOpen } from "lucide-react";
import prisma from "@/lib/prisma";
import { BookCard } from "@/components/books/book-card";
import { bookSalesStats } from "@/lib/book-queries";
import { siteConfig } from "@/lib/site-config";
import { RomanSupportBlock } from "@/components/books/roman-support-block";

export const metadata = {
  title: "Livres & eBooks solidaires",
  description: "Librairie solidaire — chaque achat soutient les actions éducatives de la Fondation Hassen Jiagoo.",
};

export const dynamic = "force-dynamic";

export default async function LivresPage() {
  let books: Awaited<ReturnType<typeof prisma.book.findMany>> = [];
  let stats = { booksSold: 0, revenueCents: 0 };
  let loadError: string | null = null;

  try {
    const [bookRows, sales] = await Promise.all([
      prisma.book.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
      }),
      bookSalesStats(),
    ]);
    books = bookRows;
    stats = { booksSold: sales.booksSold, revenueCents: sales.revenueCents };
  } catch (err) {
    console.error("[livres] catalogue indisponible:", err instanceof Error ? err.message : err);
    loadError =
      "Le catalogue est temporairement indisponible. Réessayez plus tard ou contactez-nous si le problème persiste.";
  }

  return (
    <div className="bg-fhj-section">
      <section className="relative overflow-hidden bg-gradient-to-br from-fhj-navy via-fhj-navy-mid to-fhj-navy-deep text-white">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-fhj-gold/20 blur-3xl" />
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-2 md:px-6 md:py-24 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-fhj-gold">Librairie solidaire</p>
            <h1 className="mt-4 font-[family-name:var(--font-playfair)] text-4xl font-semibold leading-tight md:text-5xl">
              Livres & eBooks solidaires
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/85">
              Découvrez notre catalogue. Les ventes contribuent aux actions éducatives de la fondation, dans les
              conditions précisées pour chaque titre.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#catalogue"
                className="rounded-full bg-gradient-to-r from-fhj-gold to-fhj-gold-light px-8 py-3.5 text-sm font-semibold text-fhj-navy shadow-lg"
              >
                Découvrir les livres
              </a>
              <Link
                href="/faire-un-don"
                className="rounded-full border-2 border-white/80 px-8 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Faire un don
              </Link>
            </div>
          </div>
          <div className="relative mx-auto hidden max-w-md md:block">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-fhj-gold/30 shadow-2xl">
              <Image
                src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&q=80"
                alt="Illustration : livres ouverts — image libre de droits"
                width={600}
                height={750}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {stats.booksSold > 0 && (
        <div className="mx-auto max-w-6xl px-4 md:-mt-12 md:px-6">
          <div className="grid gap-4 rounded-2xl border border-white/20 bg-white p-6 shadow-xl sm:grid-cols-2">
            <div className="rounded-xl border border-fhj-navy/5 bg-fhj-cream/50 p-4 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-fhj-gold-mid" strokeWidth={1.25} />
              <p className="mt-2 font-[family-name:var(--font-playfair)] text-2xl font-bold text-fhj-navy">
                {stats.booksSold}
              </p>
              <p className="text-xs font-medium text-fhj-navy/55">Livres vendus (confirmés)</p>
            </div>
            <div className="rounded-xl border border-fhj-navy/5 bg-fhj-cream/50 p-4 text-center">
              <p className="mt-2 font-[family-name:var(--font-playfair)] text-2xl font-bold text-fhj-navy">
                {(stats.revenueCents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}
              </p>
              <p className="text-xs font-medium text-fhj-navy/55">Montant encaissé (ventes confirmées)</p>
            </div>
          </div>
        </div>
      )}

      <section id="catalogue" className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
        <div className="text-center">
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy md:text-4xl">
            Catalogue
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-fhj-navy/65 md:text-base">
            eBooks PDF, ouvrages papier et titres gratuits.
          </p>
        </div>

        {loadError ? (
          <div className="mx-auto mt-12 max-w-xl rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-950">
            <p>{loadError}</p>
            <Link href="/contact" className="mt-4 inline-block font-semibold text-fhj-navy underline-offset-2 hover:underline">
              Nous contacter
            </Link>
          </div>
        ) : books.length === 0 ? (
          <div className="mx-auto mt-12 max-w-xl rounded-xl border border-fhj-navy/10 bg-white p-8 text-center">
            <p className="text-fhj-navy/70">Aucun titre n’est publié pour le moment.</p>
            <p className="mt-3 text-sm text-fhj-navy/55">
              Le catalogue sera enrichi dès qu’un ouvrage sera disponible. En attendant, vous pouvez soutenir la
              fondation par un don.
            </p>
            <Link
              href="/faire-un-don"
              className="mt-6 inline-flex rounded-md bg-fhj-navy px-5 py-2.5 text-sm font-semibold text-fhj-cream"
            >
              Faire un don
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        )}
      </section>

      <RomanSupportBlock block={siteConfig.boutique.romanBlock} />

      <section className="border-t border-fhj-navy/10 bg-fhj-navy py-14 text-center text-white">
        <h3 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold">Soutenir autrement</h3>
        <p className="mx-auto mt-3 max-w-xl text-sm text-white/75">
          Un don direct complète les ventes de livres pour soutenir les actions éducatives.
        </p>
        <Link
          href="/faire-un-don"
          className="mt-6 inline-block rounded-full border border-fhj-gold px-8 py-3 text-sm font-semibold text-fhj-gold hover:bg-fhj-gold/10"
        >
          Faire un don
        </Link>
      </section>
    </div>
  );
}
