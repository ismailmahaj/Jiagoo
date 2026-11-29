import { notFound, permanentRedirect, redirect } from "next/navigation";
import type { Metadata } from "next";
import { BlockRenderer } from "@/components/cms/block-renderer";
import { EditModeBar } from "@/components/cms/edit-mode-bar";
import { getPublishedPageBySlug, getRedirect } from "@/lib/cms";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";

type Props = { params: Promise<{ cmsSlug: string[] }> };

/** Catch-all pour pages CMS & redirections (les routes nommées existent en parallèle et ont priorité). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cmsSlug } = await params;
  const slug = cmsSlug.join("/");
  try {
    const cms = await getPublishedPageBySlug(slug, "fr");
    if (!cms) return { title: "Page" };
    return {
      title: cms.snapshot.metaTitle || cms.snapshot.title,
      description: cms.snapshot.metaDescription || undefined,
    };
  } catch {
    return {};
  }
}

export default async function CmsCatchAllPage({ params }: Props) {
  const { cmsSlug } = await params;

  const path = `/${cmsSlug.join("/")}`;
  const slug = cmsSlug.join("/");

  try {
    const redir = await getRedirect(path);
    if (redir) {
      if (redir.permanent) permanentRedirect(redir.toPath);
      redirect(redir.toPath);
    }
  } catch {
    /* ignore */
  }

  // Ne pas voler les routes système / segments réservés
  const reserved = new Set([
    "admin",
    "api",
    "connexion",
    "preview",
    "espace-donateur",
    "account",
    "checkout",
    "livres",
    "c",
  ]);
  if (reserved.has(cmsSlug[0])) notFound();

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
