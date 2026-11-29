import { BlockRenderer } from "@/components/cms/block-renderer";
import { EditModeBar } from "@/components/cms/edit-mode-bar";
import { getPublishedPageBySlug, type PublishedSnapshot } from "@/lib/cms";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";

export async function CmsPageView({
  slug,
  fallback,
}: {
  slug: string;
  fallback: React.ReactNode;
}) {
  const session = await auth();
  const editMode = canEditContent(session?.user?.role);

  try {
    const cms = await getPublishedPageBySlug(slug, "fr");
    if (cms?.snapshot?.blocks?.length) {
      const snapshot = cms.snapshot as PublishedSnapshot;
      return (
        <>
          <EditModeBar pageId={cms.page.id} pageSlug={cms.page.slug} />
          <BlockRenderer blocks={snapshot.blocks} editMode={editMode} pageId={cms.page.id} />
        </>
      );
    }
  } catch {
    /* fallback */
  }

  return (
    <>
      {editMode && <EditModeBar pageSlug={slug} />}
      {fallback}
    </>
  );
}
