import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canEditContent } from "@/lib/permissions";
import { CollectionManager } from "@/components/cms/collection-manager";

const COLLECTIONS = [
  { id: "news", label: "Actualités" },
  { id: "team", label: "Équipe" },
  { id: "testimonials", label: "Témoignages" },
  { id: "partners", label: "Partenaires" },
  { id: "faq", label: "FAQ" },
  { id: "documents", label: "Rapports et documents" },
  { id: "actions", label: "Actions et projets" },
] as const;

type Props = { searchParams: Promise<{ type?: string }> };

export default async function CollectionsPage({ searchParams }: Props) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) redirect("/admin");

  const { type } = await searchParams;
  const collection = COLLECTIONS.find((c) => c.id === type)?.id || "news";

  let entries: Awaited<ReturnType<typeof prisma.cmsEntry.findMany>> = [];
  try {
    entries = await prisma.cmsEntry.findMany({
      where: { collection },
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    });
  } catch {
    entries = [];
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">Collections</h1>
      <p className="mt-2 text-sm text-fhj-navy/65">Contenus structurés réutilisables (brouillon / publication).</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {COLLECTIONS.map((c) => (
          <Link
            key={c.id}
            href={`/admin/cms/collections?type=${c.id}`}
            className={`rounded-md px-3 py-1.5 text-sm ${collection === c.id ? "bg-fhj-navy text-white" : "border border-fhj-navy/15 bg-white"}`}
          >
            {c.label}
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <CollectionManager
          collection={collection}
          entries={entries.map((e) => ({
            id: e.id,
            title: e.title,
            slug: e.slug,
            status: e.status,
            sortOrder: e.sortOrder,
            data: e.data as Record<string, unknown>,
          }))}
        />
      </div>
    </div>
  );
}
