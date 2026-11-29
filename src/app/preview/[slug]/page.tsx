import { notFound } from "next/navigation";
import { getPageForEdit } from "@/lib/cms";

type Props = { params: Promise<{ slug: string }> };

/** Prévisualisation privée (middleware staff). */
export default async function PreviewPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPageForEdit(decodeURIComponent(slug));
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
        Prévisualisation privée — statut {page.status} — non indexable
      </p>
      <h1 className="font-display text-3xl font-semibold text-fhj-navy">{page.title}</h1>
      <div className="mt-8 space-y-8">
        {page.blocks.map((b) => (
          <section key={b.id} className="rounded-xl border border-fhj-navy/10 bg-white p-5">
            <p className="text-xs font-mono text-fhj-muted">
              {b.type} {b.visible ? "" : "(masqué)"}
            </p>
            <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-sm text-fhj-ink/80">
              {JSON.stringify(b.content, null, 2)}
            </pre>
          </section>
        ))}
      </div>
    </div>
  );
}
