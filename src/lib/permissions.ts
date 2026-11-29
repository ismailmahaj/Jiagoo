/** Rôles staff (accès /admin). ADMIN historique = propriétaire. */
export const STAFF_ROLES = ["ADMIN", "OWNER", "EDITOR", "MANAGER", "FINANCE"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
export type AppRole = "USER" | StaffRole;

export function isStaffRole(role: string | undefined | null): role is StaffRole {
  return !!role && (STAFF_ROLES as readonly string[]).includes(role);
}

export function isOwner(role: string | undefined | null): boolean {
  return role === "ADMIN" || role === "OWNER";
}

/** Contenu éditorial */
export function canEditContent(role: string | undefined | null): boolean {
  return isOwner(role) || role === "EDITOR";
}

/** Demandes (aide, bénévolat, partenaires, contact) */
export function canManageInquiries(role: string | undefined | null): boolean {
  return isOwner(role) || role === "MANAGER" || role === "EDITOR";
}

/** Dons, abonnements, exports finance */
export function canManageFinance(role: string | undefined | null): boolean {
  return isOwner(role) || role === "FINANCE";
}

/** Administration complète (utilisateurs, paramètres sensibles) */
export function canManageSystem(role: string | undefined | null): boolean {
  return isOwner(role);
}
