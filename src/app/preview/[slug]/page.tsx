import { notFound } from "next/navigation";
import { getPageForEdit } from "@/lib/cms";
import { BlockRenderer } from "@/components/cms/block-renderer";

type Props = { params: Promise<{ slug: string }> };

/** Prévisualisation privée (middleware staff) — brouillon inclus. */
export default async function PreviewPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPageForEdit(decodeURIComponent(slug));
  if (!page) notFound();

  const blocks = page.blocks.map((b) => ({
    id: b.id,
    type: b.type,
    sortOrder: b.sortOrder,
    visible: b.visible,
    content: b.content as Record<string, unknown>,
  }));

  return (
    <div>
      <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-950">
        Prévisualisation privée — statut {page.status} — non visible des visiteurs
      </p>
      <BlockRenderer blocks={blocks} />
    </div>
  );
}
