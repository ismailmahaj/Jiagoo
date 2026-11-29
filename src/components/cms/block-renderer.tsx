import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/forms/contact-form";
import { VolunteerForm } from "@/components/forms/volunteer-form";
import { PartnerForm } from "@/components/forms/partner-form";
import { AidRequestForm } from "@/components/forms/aid-request-form";
import { ButtonLink } from "@/components/ui/button";
import type { PublishedBlock } from "@/lib/cms";
import { DonateBlock } from "@/components/cms/donate-block";

function asString(v: unknown, fallback = "") {
  return typeof v === "string" ? v : fallback;
}

function Rich({ html }: { html: string }) {
  return (
    <div
      className="prose prose-fhj max-w-none text-fhj-ink/85 [&_a]:text-fhj-navy [&_a]:underline"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function BlockRenderer({
  blocks,
  editMode,
  pageId,
}: {
  blocks: PublishedBlock[];
  editMode?: boolean;
  pageId?: string;
}) {
  const visible = blocks.filter((b) => b.visible).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="cms-blocks">
      {visible.map((block) => (
        <section
          key={block.id}
          id={`block-${block.id}`}
          data-block-id={block.id}
          data-block-type={block.type}
          className="relative scroll-mt-28"
        >
          {editMode && pageId && (
            <a
              href={`/admin/cms/pages/${pageId}?block=${block.id}`}
              className="absolute right-3 top-3 z-20 rounded bg-fhj-navy/90 px-2 py-1 text-[11px] font-semibold text-fhj-cream opacity-80 hover:opacity-100"
            >
              Modifier ce bloc
            </a>
          )}
          <BlockInner block={block} />
        </section>
      ))}
    </div>
  );
}

function BlockInner({ block }: { block: PublishedBlock }) {
  const c = block.content || {};

  switch (block.type) {
    case "hero":
      return (
        <div className="relative isolate min-h-[min(70vh,640px)] overflow-hidden bg-fhj-navy text-fhj-cream">
          {asString(c.imageUrl) && (
            <Image
              src={asString(c.imageUrl)}
              alt={asString(c.imageAlt, "")}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          )}
          <div className="absolute inset-0 bg-fhj-navy/78" aria-hidden />
          <div className="relative mx-auto flex min-h-[min(70vh,640px)] max-w-7xl flex-col justify-end px-4 pb-16 pt-28 md:px-6 md:pb-20">
            {asString(c.eyebrow) && (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fhj-gold">{asString(c.eyebrow)}</p>
            )}
            <div className="accent-line mt-5" aria-hidden />
            <h1 className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-tight md:text-5xl">
              {asString(c.title)}
            </h1>
            {asString(c.subtitle) && (
              <p className="mt-6 max-w-xl text-base text-fhj-cream/88 md:text-lg">{asString(c.subtitle)}</p>
            )}
            <div className="mt-10 flex flex-wrap gap-3">
              {asString(c.primaryLabel) && asString(c.primaryHref) && (
                <ButtonLink href={asString(c.primaryHref)} variant="onDark">
                  {asString(c.primaryLabel)}
                </ButtonLink>
              )}
              {asString(c.secondaryLabel) && asString(c.secondaryHref) && (
                <ButtonLink href={asString(c.secondaryHref)} variant="onDarkSecondary">
                  {asString(c.secondaryLabel)}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      );

    case "richtext":
      return (
        <div className="mx-auto max-w-3xl px-4 py-14 md:px-6">
          <Rich html={asString(c.body)} />
        </div>
      );

    case "image_text": {
      const right = asString(c.imagePosition, "right") === "right";
      return (
        <div className="bg-fhj-cream px-4 py-16 md:px-6">
          <div
            className={`mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 ${right ? "" : "lg:[&>*:first-child]:order-2"}`}
          >
            <div>
              {asString(c.title) && (
                <h2 className="font-display text-3xl font-semibold text-fhj-navy md:text-4xl">{asString(c.title)}</h2>
              )}
              {asString(c.body) && <p className="mt-5 text-base leading-relaxed text-fhj-ink/80">{asString(c.body)}</p>}
              {asString(c.buttonLabel) && asString(c.buttonHref) && (
                <Link
                  href={asString(c.buttonHref)}
                  className="mt-8 inline-flex text-sm font-semibold text-fhj-navy underline decoration-fhj-gold/70 underline-offset-4"
                >
                  {asString(c.buttonLabel)}
                </Link>
              )}
            </div>
            {asString(c.imageUrl) && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-fhj-navy/10">
                <Image src={asString(c.imageUrl)} alt={asString(c.imageAlt)} fill className="object-cover" sizes="50vw" />
              </div>
            )}
          </div>
        </div>
      );
    }

    case "gallery": {
      const images = Array.isArray(c.images) ? (c.images as { url: string; alt: string }[]) : [];
      return (
        <div className="bg-fhj-section px-4 py-16 md:px-6">
          <div className="mx-auto max-w-7xl">
            {asString(c.title) && <h2 className="font-display text-3xl font-semibold text-fhj-navy">{asString(c.title)}</h2>}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((img, i) =>
                img.url ? (
                  <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-lg">
                    <Image src={img.url} alt={img.alt || ""} fill className="object-cover" sizes="33vw" />
                  </div>
                ) : null,
              )}
            </div>
          </div>
        </div>
      );
    }

    case "video":
      return (
        <div className="mx-auto max-w-4xl px-4 py-14 md:px-6">
          {asString(c.title) && <h2 className="mb-6 font-display text-2xl font-semibold text-fhj-navy">{asString(c.title)}</h2>}
          {asString(c.url) && (
            <div className="aspect-video overflow-hidden rounded-lg bg-black">
              <iframe
                src={asString(c.url).replace("watch?v=", "embed/")}
                title={asString(c.title) || "Vidéo"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
          {asString(c.caption) && <p className="mt-3 text-sm text-fhj-muted">{asString(c.caption)}</p>}
        </div>
      );

    case "actions": {
      const items = Array.isArray(c.items) ? (c.items as { title: string; body: string; href: string }[]) : [];
      return (
        <div className="bg-fhj-section px-4 py-16 md:px-6">
          <div className="mx-auto max-w-7xl">
            <div className="accent-line" aria-hidden />
            <h2 className="mt-5 font-display text-3xl font-semibold text-fhj-navy md:text-4xl">{asString(c.title)}</h2>
            {asString(c.subtitle) && <p className="mt-3 max-w-2xl text-fhj-ink/75">{asString(c.subtitle)}</p>}
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {items.map((item, i) => (
                <article key={i} className="rounded-lg border border-fhj-navy/10 bg-fhj-white p-7">
                  <span className="mb-4 block h-1 w-10 bg-fhj-gold" aria-hidden />
                  <h3 className="font-display text-xl font-semibold text-fhj-navy">{item.title}</h3>
                  <p className="mt-3 text-sm text-fhj-ink/75">{item.body}</p>
                  {item.href && (
                    <Link href={item.href} className="mt-6 inline-block text-sm font-semibold text-fhj-navy underline-offset-4 hover:underline">
                      En savoir plus
                    </Link>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case "stats": {
      const items = Array.isArray(c.items) ? (c.items as { value: string; label: string }[]) : [];
      if (items.length === 0) return null;
      return (
        <div className="bg-fhj-cream px-4 py-14 md:px-6">
          <div className="mx-auto max-w-5xl">
            {asString(c.title) && <h2 className="text-center font-display text-2xl font-semibold text-fhj-navy">{asString(c.title)}</h2>}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {items.map((s, i) => (
                <div key={i} className="rounded-xl border border-fhj-navy/10 bg-white p-6 text-center">
                  <p className="font-display text-3xl font-semibold text-fhj-navy">{s.value}</p>
                  <p className="mt-2 text-sm text-fhj-muted">{s.label}</p>
                </div>
              ))}
            </div>
            {asString(c.note) && <p className="mt-4 text-center text-xs text-fhj-muted">{asString(c.note)}</p>}
          </div>
        </div>
      );
    }

    case "testimonials": {
      const items = Array.isArray(c.items) ? (c.items as { quote: string; attribution: string }[]) : [];
      if (items.length === 0) return null;
      return (
        <div className="bg-fhj-section px-4 py-16 md:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-3xl font-semibold text-fhj-navy">{asString(c.title, "Témoignages")}</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {items.map((t, i) => (
                <blockquote key={i} className="rounded-xl border border-fhj-navy/10 bg-white p-6">
                  <p className="text-sm leading-relaxed text-fhj-ink/85">« {t.quote} »</p>
                  <footer className="mt-4 text-xs font-semibold text-fhj-navy">{t.attribution}</footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case "team": {
      const items = Array.isArray(c.items) ? (c.items as { name: string; role: string; photoUrl: string }[]) : [];
      if (items.length === 0) return null;
      return (
        <div className="bg-fhj-cream px-4 py-16 md:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-3xl font-semibold text-fhj-navy">{asString(c.title, "Équipe")}</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
              {items.map((m, i) => (
                <li key={i} className="text-center">
                  {m.photoUrl && (
                    <div className="relative mx-auto mb-3 h-28 w-28 overflow-hidden rounded-full">
                      <Image src={m.photoUrl} alt="" fill className="object-cover" sizes="112px" />
                    </div>
                  )}
                  <p className="font-semibold text-fhj-navy">{m.name}</p>
                  <p className="text-sm text-fhj-muted">{m.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    case "faq": {
      const items = Array.isArray(c.items) ? (c.items as { question: string; answer: string }[]) : [];
      return (
        <div className="mx-auto max-w-3xl px-4 py-14 md:px-6">
          <h2 className="font-display text-3xl font-semibold text-fhj-navy">{asString(c.title, "FAQ")}</h2>
          <div className="mt-8 space-y-3">
            {items.map((f, i) => (
              <details key={i} className="rounded-lg border border-fhj-navy/10 bg-white p-4">
                <summary className="cursor-pointer font-medium text-fhj-navy">{f.question}</summary>
                <div className="mt-3 text-sm text-fhj-ink/80">
                  <Rich html={f.answer} />
                </div>
              </details>
            ))}
          </div>
        </div>
      );
    }

    case "documents": {
      const items = Array.isArray(c.items) ? (c.items as { title: string; href: string }[]) : [];
      if (items.length === 0) return null;
      return (
        <div className="mx-auto max-w-3xl px-4 py-14 md:px-6">
          <h2 className="font-display text-2xl font-semibold text-fhj-navy">{asString(c.title, "Documents")}</h2>
          <ul className="mt-6 space-y-2">
            {items.map((d, i) => (
              <li key={i}>
                <a href={d.href} className="text-sm font-medium text-fhj-navy underline-offset-2 hover:underline" target="_blank" rel="noopener noreferrer">
                  {d.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    case "cta":
      return (
        <div className="px-4 py-12 md:px-6">
          <div className={`mx-auto max-w-4xl overflow-hidden rounded-lg ${asString(c.variant) === "cream" ? "bg-fhj-cream text-fhj-navy" : "bg-fhj-navy text-fhj-cream"} px-8 py-14 text-center`}>
            <h2 className="font-display text-3xl font-semibold">{asString(c.title)}</h2>
            {asString(c.body) && <p className="mx-auto mt-4 max-w-xl text-sm opacity-85">{asString(c.body)}</p>}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {asString(c.primaryLabel) && (
                <ButtonLink href={asString(c.primaryHref, "/")} variant={asString(c.variant) === "cream" ? "primary" : "onDark"}>
                  {asString(c.primaryLabel)}
                </ButtonLink>
              )}
              {asString(c.secondaryLabel) && (
                <ButtonLink href={asString(c.secondaryHref, "/")} variant={asString(c.variant) === "cream" ? "secondary" : "onDarkSecondary"}>
                  {asString(c.secondaryLabel)}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      );

    case "book":
      if (!asString(c.href)) return null;
      return (
        <div className="border-t border-fhj-navy/10 bg-fhj-cream px-4 py-16 md:px-6">
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[180px_1fr] md:items-center">
            {asString(c.coverUrl) ? (
              <div className="relative mx-auto aspect-[2/3] w-36 overflow-hidden rounded-lg border md:w-full">
                <Image src={asString(c.coverUrl)} alt={asString(c.title)} fill className="object-cover" sizes="180px" />
              </div>
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center rounded-lg bg-fhj-navy/5 text-xs text-fhj-muted">Couverture</div>
            )}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-fhj-navy/55">Découvrir le livre</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-fhj-navy">{asString(c.title)}</h2>
              <p className="mt-3 text-sm text-fhj-ink/80">{asString(c.description)}</p>
              {asString(c.supportNote) && <p className="mt-2 text-sm text-fhj-muted">{asString(c.supportNote)}</p>}
              <Link href={asString(c.href)} className="mt-6 inline-flex rounded-md bg-fhj-navy px-5 py-2.5 text-sm font-semibold text-fhj-cream">
                Voir le livre
              </Link>
            </div>
          </div>
        </div>
      );

    case "form": {
      const type = asString(c.formType, "contact");
      return (
        <div className="bg-fhj-cream px-4 py-14 md:px-6">
          <div className="mx-auto max-w-xl">
            <h2 className="font-display text-2xl font-semibold text-fhj-navy">{asString(c.title)}</h2>
            {asString(c.intro) && <p className="mt-3 text-sm text-fhj-ink/75">{asString(c.intro)}</p>}
            <div className="mt-8">
              {type === "volunteer" ? <VolunteerForm /> : type === "partner" ? <PartnerForm /> : type === "aid" ? <AidRequestForm /> : <ContactForm />}
            </div>
          </div>
        </div>
      );
    }

    case "donate":
      return (
        <DonateBlock
          title={asString(c.title, "Faire un don")}
          intro={asString(c.intro)}
          showOnce={c.showOnce !== false}
          showMonthly={c.showMonthly !== false}
        />
      );

    default:
      return null;
  }
}
