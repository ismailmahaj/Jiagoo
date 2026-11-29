import { redirect } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { canEditContent } from "@/lib/permissions";
import { MediaUploadForm } from "@/components/admin/media-upload-form";

export default async function AdminMediasPage() {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) {
    redirect("/admin");
  }

  let assets: Awaited<ReturnType<typeof prisma.mediaAsset.findMany>> = [];
  try {
    assets = await prisma.mediaAsset.findMany({
      where: { visibility: "PUBLIC" },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  } catch {
    assets = [];
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">Médiathèque</h1>
      <p className="mt-2 max-w-2xl text-sm text-fhj-navy/65">
        Images et PDF publics. Les pièces confidentielles (demandes d’aide) ne rejoignent jamais automatiquement cette
        médiathèque.
      </p>

      <div className="mt-8">
        <MediaUploadForm />
      </div>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((a) => (
          <li key={a.id} className="rounded-xl border border-fhj-navy/10 bg-white p-4 text-sm">
            <p className="font-medium text-fhj-navy">{a.title || a.filename}</p>
            <p className="mt-1 text-xs text-fhj-muted">
              {a.mimeType} · {(a.sizeBytes / 1024).toFixed(0)} Ko
            </p>
            <p className="mt-1 text-xs">Alt : {a.alt || "—"}</p>
            <p className="mt-1 text-xs">Droits : {a.rightsNote || "—"}</p>
            <a href={a.url} className="mt-3 inline-block text-xs font-medium underline" target="_blank" rel="noreferrer">
              Ouvrir
            </a>
          </li>
        ))}
        {assets.length === 0 && <li className="text-sm text-fhj-muted">Aucun média public.</li>}
      </ul>
    </div>
  );
}
