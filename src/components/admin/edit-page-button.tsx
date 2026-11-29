import Link from "next/link";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";

export async function EditPageButton({ slug }: { slug: string }) {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60]">
      <Link
        href={`/admin/contenu/${encodeURIComponent(slug)}`}
        className="inline-flex items-center rounded-md bg-fhj-navy px-4 py-2.5 text-sm font-semibold text-fhj-cream shadow-lg ring-2 ring-fhj-gold/40"
      >
        Modifier cette page
      </Link>
    </div>
  );
}
