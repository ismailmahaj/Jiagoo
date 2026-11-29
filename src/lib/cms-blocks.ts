/** Définition des blocs du constructeur visuel — interface FR. */

export const CMS_BLOCK_TYPES = [
  "hero",
  "richtext",
  "image_text",
  "gallery",
  "video",
  "actions",
  "stats",
  "testimonials",
  "team",
  "faq",
  "documents",
  "cta",
  "book",
  "form",
  "donate",
] as const;

export type CmsBlockType = (typeof CMS_BLOCK_TYPES)[number];

export const CMS_BLOCK_LABELS: Record<CmsBlockType, string> = {
  hero: "Bannière principale",
  richtext: "Texte enrichi",
  image_text: "Image avec texte",
  gallery: "Galerie",
  video: "Vidéo",
  actions: "Présentation des actions",
  stats: "Chiffres d’impact",
  testimonials: "Témoignages",
  team: "Équipe",
  faq: "FAQ",
  documents: "Documents téléchargeables",
  cta: "Boutons / appel à l’action",
  book: "Présentation d’un livre",
  form: "Formulaire",
  donate: "Module de don PayPal",
};

export type BlockContent = Record<string, unknown>;

export function defaultBlockContent(type: CmsBlockType): BlockContent {
  switch (type) {
    case "hero":
      return {
        eyebrow: "",
        title: "Nouveau titre",
        subtitle: "",
        imageUrl: "",
        imageAlt: "",
        align: "left",
        primaryLabel: "Faire un don",
        primaryHref: "/faire-un-don",
        secondaryLabel: "",
        secondaryHref: "",
      };
    case "richtext":
      return { body: "<p>Votre texte…</p>", align: "left" };
    case "image_text":
      return {
        title: "",
        body: "",
        imageUrl: "",
        imageAlt: "",
        imagePosition: "right",
        buttonLabel: "",
        buttonHref: "",
      };
    case "gallery":
      return { title: "", images: [] as { url: string; alt: string }[] };
    case "video":
      return { title: "", url: "", caption: "" };
    case "actions":
      return {
        title: "Nos actions",
        subtitle: "",
        items: [] as { title: string; body: string; href: string }[],
      };
    case "stats":
      return {
        title: "",
        items: [] as { value: string; label: string }[],
        note: "N’affichez que des chiffres validés.",
      };
    case "testimonials":
      return { title: "Témoignages", items: [] as { quote: string; attribution: string }[] };
    case "team":
      return { title: "Équipe", items: [] as { name: string; role: string; photoUrl: string }[] };
    case "faq":
      return { title: "FAQ", items: [] as { question: string; answer: string }[] };
    case "documents":
      return { title: "Documents", items: [] as { title: string; href: string }[] };
    case "cta":
      return {
        title: "",
        body: "",
        primaryLabel: "En savoir plus",
        primaryHref: "/",
        secondaryLabel: "",
        secondaryHref: "",
        variant: "navy",
      };
    case "book":
      return {
        title: "",
        description: "",
        coverUrl: "",
        href: "",
        supportNote: "",
      };
    case "form":
      return {
        formType: "contact",
        title: "Nous contacter",
        intro: "",
      };
    case "donate":
      return {
        title: "Faire un don",
        intro: "",
        showOnce: true,
        showMonthly: true,
      };
    default:
      return {};
  }
}

export function isCmsBlockType(v: string): v is CmsBlockType {
  return (CMS_BLOCK_TYPES as readonly string[]).includes(v);
}
