import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canEditContent } from "@/lib/permissions";
import { ImportContentButton } from "@/components/admin/import-content-button";
import { CreatePageForm } from "@/components/cms/create-page-form";

type Props = { searchParams: Promise<{ slug?: string }> };

export default async function CmsPagesListPage({ searchParams }: Props) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) redirect("/admin");

  const { slug } = await searchParams;
  if (slug) {
    const page = await prisma.cmsPage.findFirst({ where: { slug, locale: "fr" } });
    if (page) redirect(`/admin/cms/pages/${page.id}`);
  }

  let pages: Awaited<ReturnType<typeof prisma.cmsPage.findMany>> = [];
  try {
    pages = await prisma.cmsPage.findMany({ orderBy: [{ isHomepage: "desc" }, { slug: "asc" }] });
  } catch {
    pages = [];
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">Pages du site</h1>
          <p className="mt-2 text-sm text-fhj-navy/65">
            Créez, éditez et publiez sans toucher au code. Les visiteurs ne voient que les pages publiées.
          </p>
        </div>
        <ImportContentButton />
      </div>

      <div className="mt-8">
        <CreatePageForm />
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-fhj-navy/10 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b bg-fhj-section text-xs uppercase text-fhj-navy/60">
            <tr>
              <th className="px-4 py-3">Titre</th>
              <th className="px-4 py-3">URL</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Accueil</th>
              <th className="px-4 py-3">Modifié</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p.id} className="border-b border-fhj-navy/5">
                <td className="px-4 py-3 font-medium">{p.title}</td>
                <td className="px-4 py-3 font-mono text-xs">/{p.slug === "accueil" ? "" : p.slug}</td>
                <td className="px-4 py-3">{p.status}</td>
                <td className="px-4 py-3">{p.isHomepage ? "Oui" : "—"}</td>
                <td className="px-4 py-3 text-xs">{p.updatedAt.toLocaleString("fr-BE")}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/cms/pages/${p.id}`} className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                    Éditeur visuel
                  </Link>
                </td>
              </tr>
            ))}
            {pages.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-fhj-muted">
                  Aucune page. Cliquez sur « Importer les contenus » pour démarrer avec l’existant.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
