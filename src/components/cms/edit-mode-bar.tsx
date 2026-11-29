import Link from "next/link";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";

export async function EditModeBar({
  pageSlug,
  pageId,
}: {
  pageSlug?: string;
  pageId?: string;
}) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) return null;

  const editHref = pageId
    ? `/admin/cms/pages/${pageId}`
    : pageSlug
      ? `/admin/cms/pages?slug=${encodeURIComponent(pageSlug)}`
      : "/admin/cms/pages";

  return (
    <div className="sticky top-0 z-[70] border-b border-fhj-gold/30 bg-fhj-navy text-fhj-cream">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm md:px-6">
        <p className="font-medium">
          Mode édition <span className="text-fhj-gold">· visible uniquement par les administrateurs</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={editHref} className="rounded-md bg-fhj-gold px-3 py-1.5 text-xs font-semibold text-fhj-navy-deep">
            Modifier cette page
          </Link>
          <Link href="/admin/cms/pages" className="rounded-md border border-fhj-gold/40 px-3 py-1.5 text-xs font-medium text-fhj-gold">
            Toutes les pages
          </Link>
          <Link href="/admin" className="rounded-md border border-white/20 px-3 py-1.5 text-xs text-fhj-cream/80">
            Tableau de bord
          </Link>
        </div>
      </div>
    </div>
  );
}
