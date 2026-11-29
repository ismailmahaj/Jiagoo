import { BlockRenderer } from "@/components/cms/block-renderer";
import { EditModeBar } from "@/components/cms/edit-mode-bar";
import { getHomepage } from "@/lib/cms";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";
import HomeFallback from "@/components/cms/home-fallback";

export default async function HomePage() {
  const session = await auth();
  const editMode = canEditContent(session?.user?.role);

  try {
    const cms = await getHomepage("fr");
    if (cms?.snapshot?.blocks?.length) {
      return (
        <>
          <EditModeBar pageId={cms.page.id} pageSlug={cms.page.slug} />
          <BlockRenderer blocks={cms.snapshot.blocks} editMode={editMode} pageId={cms.page.id} />
        </>
      );
    }
  } catch {
    /* fallback */
  }

  return (
    <>
      {editMode && <EditModeBar pageSlug="accueil" />}
      <HomeFallback />
    </>
  );
}
