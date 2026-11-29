/** Textes éditoriaux publics — source unique, facilement modifiable. */

export const missionSummary =
  "La Fondation Hassen Jiagoo accompagne les jeunes issus des minorités mauriciennes en situation de précarité grâce au soutien scolaire, aux aides éducatives et au mentorat.";

export const foundationHistory = `La Fondation Hassen Jiagoo est née d’une conviction profonde : l’éducation est le plus puissant levier d’émancipation et d’égalité des chances. En se consacrant au soutien scolaire et à l’accompagnement pédagogique des minorités mauriciennes en situation de précarité, la fondation s’engage à briser les cercles de la vulnérabilité socio-économique par la réussite éducative.`;

export const values = [
  {
    title: "Équité",
    body: "Permettre à chaque jeune, quelle que soit son origine ou sa situation sociale, d’accéder aux mêmes opportunités de réussite.",
  },
  {
    title: "Dignité et proximité",
    body: "Une action ancrée sur le terrain, menée dans le respect de l’histoire et des besoins réels des familles accompagnées.",
  },
  {
    title: "Engagement durable",
    body: "Un suivi régulier des bénéficiaires pour favoriser un impact positif et pérenne sur leur parcours.",
  },
] as const;

export const programs = [
  {
    id: "soutien-scolaire",
    title: "Soutien scolaire personnalisé",
    shortTitle: "Consolider les apprentissages",
    short: "Soutien scolaire et aide aux devoirs.",
    body: "Un accompagnement pédagogique et une aide aux devoirs pour consolider les apprentissages fondamentaux et prévenir le décrochage.",
    goals: [
      "Renforcer la compréhension",
      "Développer des méthodes de travail",
      "Encourager la régularité",
      "Redonner confiance",
    ],
  },
  {
    id: "aides-scolaires",
    title: "Aides liées à la scolarité",
    shortTitle: "Lever les obstacles matériels",
    short: "Aides liées à la scolarité.",
    body: "Une aide destinée à lever les freins financiers à la scolarisation, notamment par la prise en charge de frais de scolarité, de fournitures ou de matériel, selon les dispositifs disponibles.",
  },
  {
    id: "mentorat",
    title: "Mentorat et orientation",
    shortTitle: "Accompagner les ambitions",
    short: "Mentorat, confiance et orientation.",
    body: "Un accompagnement humain pour redonner confiance aux élèves, valoriser leur potentiel et les guider vers des parcours d’avenir.",
    pillars: [
      "L’écoute",
      "La définition d’objectifs",
      "La découverte des parcours",
      "Le suivi dans la durée",
    ],
  },
] as const;

export const accompanimentSteps = [
  "Vous nous présentez votre situation.",
  "Nous échangeons sur vos besoins.",
  "Nous étudions les possibilités d’accompagnement.",
  "Nous construisons un suivi adapté lorsque la demande est acceptée.",
] as const;

export const navMain = [
  { href: "/notre-fondation", label: "Notre fondation" },
  { href: "/nos-actions", label: "Nos actions" },
  { href: "/demander-de-laide", label: "Demander de l’aide" },
  { href: "/faire-un-don", label: "Faire un don" },
  { href: "/nous-rejoindre", label: "Nous rejoindre" },
] as const;

export const imageCredits = {
  hero: {
    src: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=80",
    alt: "Illustration : élèves en classe — image libre de droits, non représentative de bénéficiaires de la fondation.",
  },
  conviction: {
    src: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1200&q=80",
    alt: "Illustration : espace d’apprentissage — image libre de droits, non représentative de bénéficiaires de la fondation.",
  },
  actions: {
    src: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80",
    alt: "Illustration : livres et matériel scolaire — image libre de droits.",
  },
} as const;
