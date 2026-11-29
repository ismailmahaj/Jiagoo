import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";
import { getPageForEdit } from "@/lib/cms";
import { CmsPageEditor } from "@/components/admin/cms-page-editor";

type Props = { params: Promise<{ slug: string }> };

export default async function AdminContenuSlugPage({ params }: Props) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    redirect("/admin");
  }

  const { slug } = await params;
  const page = await getPageForEdit(decodeURIComponent(slug));
  if (!page) notFound();

  return (
    <div>
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">
        Éditer · {page.title}
      </h1>
      <p className="mt-2 text-sm text-fhj-muted">
        Slug <code>{page.slug}</code> · {page.status}
      </p>
      <CmsPageEditor
        pageId={page.id}
        slug={page.slug}
        initialTitle={page.title}
        initialMetaTitle={page.metaTitle || ""}
        initialMetaDescription={page.metaDescription || ""}
        initialStatus={page.status}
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
  );
}
