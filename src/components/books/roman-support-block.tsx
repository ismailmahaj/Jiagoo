import Image from "next/image";
import Link from "next/link";

type RomanBlock = {
  enabled: boolean;
  title: string;
  description: string;
  coverImage: string | null;
  href: string | null;
  supportNote: string;
};

/** Bloc « Soutenir autrement » — publié uniquement si enabled + lien validé. */
export function RomanSupportBlock({ block }: { block: RomanBlock }) {
  if (!block.enabled || !block.href) {
    return null;
  }

  return (
    <section className="border-t border-fhj-navy/10 bg-fhj-cream py-16">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 md:grid-cols-[200px_1fr] md:px-6 md:items-center">
        {block.coverImage ? (
          <div className="relative mx-auto aspect-[2/3] w-40 overflow-hidden rounded-lg border border-fhj-navy/10 shadow-md md:w-full">
            <Image src={block.coverImage} alt={`Couverture : ${block.title}`} fill className="object-cover" sizes="200px" />
          </div>
        ) : (
          <div className="flex aspect-[2/3] w-40 items-center justify-center rounded-lg bg-fhj-navy/5 text-xs text-fhj-muted md:w-full">
            Couverture
          </div>
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-fhj-navy/55">
            Soutenir autrement : découvrir le roman
          </p>
          <h2 className="mt-3 font-display text-2xl font-semibold text-fhj-navy md:text-3xl">{block.title}</h2>
          <p className="mt-4 text-sm leading-relaxed text-fhj-ink/80">{block.description}</p>
          <p className="mt-3 text-sm text-fhj-muted">{block.supportNote}</p>
          <Link
            href={block.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex rounded-md bg-fhj-navy px-5 py-2.5 text-sm font-semibold text-fhj-cream hover:bg-fhj-navy-mid"
          >
            Découvrir le roman
          </Link>
        </div>
      </div>
    </section>
  );
}
