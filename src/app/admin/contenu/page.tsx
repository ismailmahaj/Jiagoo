import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canEditContent } from "@/lib/permissions";
import { ImportContentButton } from "@/components/admin/import-content-button";

export default async function AdminContenuPage() {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    redirect("/admin");
  }

  let pages: { id: string; slug: string; title: string; status: string; updatedAt: Date; locale: string }[] = [];
  try {
    pages = await prisma.cmsPage.findMany({ orderBy: { slug: "asc" } });
  } catch {
    pages = [];
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">
            Pages & contenu
          </h1>
          <p className="mt-2 text-sm text-fhj-navy/65">
            Édition par blocs, brouillons, publication et historique. Les prévisualisations restent privées.
          </p>
        </div>
        <ImportContentButton />
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-fhj-navy/10 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-fhj-navy/10 bg-fhj-section text-xs uppercase text-fhj-navy/60">
            <tr>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Titre</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Langue</th>
              <th className="px-4 py-3">Modifié</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p.id} className="border-b border-fhj-navy/5">
                <td className="px-4 py-3 font-mono text-xs">{p.slug}</td>
                <td className="px-4 py-3">{p.title}</td>
                <td className="px-4 py-3">{p.status}</td>
                <td className="px-4 py-3">{p.locale}</td>
                <td className="px-4 py-3 text-xs">{p.updatedAt.toLocaleString("fr-BE")}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/contenu/${p.slug}`} className="font-medium text-fhj-navy underline-offset-2 hover:underline">
                    Éditer
                  </Link>
                </td>
              </tr>
            ))}
            {pages.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-fhj-muted">
                  Aucune page CMS. Cliquez sur « Importer les contenus » pour démarrer.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
