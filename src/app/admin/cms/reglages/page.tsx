import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canEditContent } from "@/lib/permissions";
import { getSetting } from "@/lib/cms";
import { siteConfig } from "@/lib/site-config";
import { SettingsForm } from "@/components/cms/settings-form";

export default async function CmsReglagesPage() {
  const session = await auth();
  if (!canEditContent(session?.user?.role)) redirect("/admin");

  const nav = await getSetting("nav.main", {
    items: [
      { href: "/notre-fondation", label: "Notre fondation" },
      { href: "/nos-actions", label: "Nos actions" },
      { href: "/faire-un-don", label: "Faire un don" },
    ],
  });
  const contact = await getSetting("contact", {
    email: siteConfig.contact.email,
    phoneDisplay: siteConfig.contact.phoneDisplay,
    phoneInternational: siteConfig.contact.phoneInternational,
    phoneHref: siteConfig.contact.phoneHref,
    addressLines: [...siteConfig.contact.addressLines],
    actionArea: siteConfig.contact.actionArea,
  });
  const branding = await getSetting("site.branding", {
    logoUrl: "/logo-fondation-hassen-jiagoo.jpg",
    faviconUrl: "/favicon.ico",
    primaryColor: "#0A1F3D",
    accentColor: "#C9A227",
  });
  const donations = await getSetting("donations.amounts", {
    once: [...siteConfig.donations.suggestedOnce],
    monthly: [...siteConfig.donations.suggestedMonthly],
    monthlyCustomEnabled: false,
  });
  const footer = await getSetting("footer", {
    blurb: "",
    extraLinks: [] as { href: string; label: string }[],
  });

  return (
    <div>
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-fhj-navy">Réglages globaux</h1>
      <p className="mt-2 text-sm text-fhj-navy/65">Menus, coordonnées, identité visuelle et montants de don suggérés.</p>
      <div className="mt-8">
        <SettingsForm
          initial={{
            nav,
            contact,
            branding,
            donations,
            footer,
          }}
        />
      </div>
    </div>
  );
}
