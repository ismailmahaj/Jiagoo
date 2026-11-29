import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BlockRenderer } from "@/components/cms/block-renderer";
import { EditModeBar } from "@/components/cms/edit-mode-bar";
import { getPublishedPageBySlug } from "@/lib/cms";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const cms = await getPublishedPageBySlug(slug, "fr");
    if (!cms) return { title: "Page" };
    return {
      title: cms.snapshot.metaTitle || cms.snapshot.title,
      description: cms.snapshot.metaDescription || undefined,
    };
  } catch {
    return { title: "Page" };
  }
}

/** Pages CMS créées librement : /c/[slug] — les pages historiques gardent leur URL dédiée. */
export default async function CmsDynamicPage({ params }: Props) {
  const { slug } = await params;
  const session = await auth();
  const editMode = canEditContent(session?.user?.role);

  const cms = await getPublishedPageBySlug(slug, "fr");
  if (!cms?.snapshot?.blocks?.length) notFound();

  return (
    <>
      <EditModeBar pageId={cms.page.id} pageSlug={cms.page.slug} />
      <BlockRenderer blocks={cms.snapshot.blocks} editMode={editMode} pageId={cms.page.id} />
    </>
  );
}
