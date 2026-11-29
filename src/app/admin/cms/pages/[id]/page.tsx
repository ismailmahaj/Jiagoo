import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";
import { getPageForEditById } from "@/lib/cms";
import { VisualPageEditor } from "@/components/cms/visual-page-editor";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ block?: string }> };

export default async function CmsPageEditorPage({ params, searchParams }: Props) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) redirect("/admin");

  const { id } = await params;
  const { block } = await searchParams;
  const page = await getPageForEditById(id);
  if (!page) notFound();

  return (
    <div>
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">
        Éditeur · {page.title}
      </h1>
      <p className="mt-2 text-sm text-fhj-muted">
        Glissez les sections pour les réordonner, modifiez les champs, puis publiez pour mettre à jour le site.
      </p>
      <div className="mt-6">
        <VisualPageEditor
          pageId={page.id}
          initialSlug={page.slug}
          initialTitle={page.title}
          initialMetaTitle={page.metaTitle || ""}
          initialMetaDescription={page.metaDescription || ""}
          initialStatus={page.status}
          initialIsHomepage={page.isHomepage}
          focusBlockId={block}
          initialBlocks={page.blocks.map((b) => ({
            id: b.id,
            type: b.type,
            sortOrder: b.sortOrder,
            visible: b.visible,
            content: b.content as Record<string, unknown>,
          }))}
          revisions={page.revisions.map((r) => ({
            id: r.id,
            label: r.label,
            createdAt: r.createdAt.toISOString(),
          }))}
        />
      </div>
    </div>
  );
}
