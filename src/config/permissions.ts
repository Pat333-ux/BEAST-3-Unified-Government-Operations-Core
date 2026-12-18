
import { ACCESS_ROLES, type AccessRole } from "./constants.js";

/**
 * BEAST 3.0 Permission Definitions
 *
 * Permissions describe allowed actions.
 * They do not independently grant access.
 *
 * Authorization must additionally verify:
 * - Authenticated identity
 * - Organization and tenant boundaries
 * - Resource ownership and scope
 * - Consent and applicable policy
 * - Delegated authority
 * - Required approval workflows
 *
 * A role is not proof of government authority or agency authorization.
 */

export const PERMISSIONS = Object.freeze({
  PLATFORM_READ: "platform:read",
  PLATFORM_ADMIN: "platform:admin",

  SERVICES_READ: "services:read",
  SERVICES_REGISTER: "services:register",
  SERVICES_UPDATE: "services:update",
  SERVICES_DISABLE: "services:disable",

  RESIDENT_SERVICES_READ: "resident-services:read",
  RESIDENT_SERVICES_MANAGE: "resident-services:manage",

  BENEFITS_READ: "benefits:read",
  BENEFITS_MANAGE: "benefits:manage",

  RIGHTS_READ: "rights:read",
  RIGHTS_MANAGE: "rights:manage",

  FAMILY_STABILITY_READ: "family-stability:read",
  FAMILY_STABILITY_MANAGE: "family-stability:manage",

  ADMINISTRATION_READ: "administration:read",
  ADMINISTRATION_MANAGE: "administration:manage",

  INTEGRATIONS_READ: "integrations:read",
  INTEGRATIONS_MANAGE: "integrations:manage",

  AUDIT_READ: "audit:read",
  AUDIT_EXPORT: "audit:export",

  MONITORING_READ: "monitoring:read",
  SECURITY_MANAGE: "security:manage"
} as const);

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const ALL_PERMISSIONS = Object.freeze(
  Object.values(PERMISSIONS)
) as readonly Permission[];

const rolePermissions: Readonly<
  Record<AccessRole, readonly Permission[]>
> = Object.freeze({
  [ACCESS_ROLES.PLATFORM_ADMINISTRATOR]: Object.freeze([
    PERMISSIONS.PLATFORM_READ,
    PERMISSIONS.PLATFORM_ADMIN,
    PERMISSIONS.SERVICES_READ,
    PERMISSIONS.SERVICES_REGISTER,
    PERMISSIONS.SERVICES_UPDATE,
    PERMISSIONS.SERVICES_DISABLE,
    PERMISSIONS.ADMINISTRATION_READ,
    PERMISSIONS.ADMINISTRATION_MANAGE,
    PERMISSIONS.INTEGRATIONS_READ,
    PERMISSIONS.INTEGRATIONS_MANAGE,
    PERMISSIONS.AUDIT_READ,
    PERMISSIONS.AUDIT_EXPORT,
    PERMISSIONS.MONITORING_READ,
    PERMISSIONS.SECURITY_MANAGE
  ]),

  [ACCESS_ROLES.OPERATIONS_ADMINISTRATOR]: Object.freeze([
    PERMISSIONS.PLATFORM_READ,
    PERMISSIONS.SERVICES_READ,
    PERMISSIONS.SERVICES_UPDATE,
    PERMISSIONS.ADMINISTRATION_READ,
    PERMISSIONS.ADMINISTRATION_MANAGE,
    PERMISSIONS.INTEGRATIONS_READ,
    PERMISSIONS.MONITORING_READ,
    PERMISSIONS.AUDIT_READ
  ]),

  [ACCESS_ROLES.SERVICE_OPERATOR]: Object.freeze([
    PERMISSIONS.PLATFORM_READ,
    PERMISSIONS.SERVICES_READ,
    PERMISSIONS.RESIDENT_SERVICES_READ,
    PERMISSIONS.RESIDENT_SERVICES_MANAGE,
    PERMISSIONS.BENEFITS_READ,
    PERMISSIONS.RIGHTS_READ,
    PERMISSIONS.FAMILY_STABILITY_READ,
    PERMISSIONS.MONITORING_READ
  ]),

  [ACCESS_ROLES.AUDITOR]: Object.freeze([
    PERMISSIONS.PLATFORM_READ,
    PERMISSIONS.SERVICES_READ,
    PERMISSIONS.AUDIT_READ,
    PERMISSIONS.AUDIT_EXPORT,
    PERMISSIONS.MONITORING_READ
  ]),

  [ACCESS_ROLES.INTEGRATION_SERVICE]: Object.freeze([
    PERMISSIONS.SERVICES_READ,
    PERMISSIONS.INTEGRATIONS_READ
  ]),

  [ACCESS_ROLES.RESIDENT]: Object.freeze([
    PERMISSIONS.PLATFORM_READ,
    PERMISSIONS.RESIDENT_SERVICES_READ,
    PERMISSIONS.BENEFITS_READ,
    PERMISSIONS.RIGHTS_READ,
    PERMISSIONS.FAMILY_STABILITY_READ
  ])
});

const VALID_ROLES = new Set<string>(
  Object.values(ACCESS_ROLES)
);

const VALID_PERMISSIONS = new Set<string>(
  ALL_PERMISSIONS
);

export function isValidRole(
  role: unknown
): role is AccessRole {
  return (
    typeof role === "string" &&
    VALID_ROLES.has(role)
  );
}

export function isValidPermission(
  permission: unknown
): permission is Permission {
  return (
    typeof permission === "string" &&
    VALID_PERMISSIONS.has(permission)
  );
}

export function getRolePermissions(
  role: AccessRole
): readonly Permission[] {
  if (!isValidRole(role)) {
    return Object.freeze([]);
  }

  return rolePermissions[role] ?? Object.freeze([]);
}

export function hasPermission(
  role: AccessRole,
  permission: Permission
): boolean {
  if (
    !isValidRole(role) ||
    !isValidPermission(permission)
  ) {
    return false;
  }

  return getRolePermissions(role).includes(permission);
}

export function hasAnyPermission(
  role: AccessRole,
  permissions: readonly Permission[]
): boolean {
  if (!isValidRole(role) || permissions.length === 0) {
    return false;
  }

  return permissions.some((permission) =>
    hasPermission(role, permission)
  );
}

export function hasAllPermissions(
  role: AccessRole,
  permissions: readonly Permission[]
): boolean {
  if (!isValidRole(role)) {
    return false;
  }

  return permissions.every((permission) =>
    hasPermission(role, permission)
  );
}

export function listAvailableRoles(): readonly AccessRole[] {
  return Object.freeze(
    Object.values(ACCESS_ROLES)
  );
}

export function listAvailablePermissions(): readonly Permission[] {
  return ALL_PERMISSIONS;
}

export function getRolePermissionMap(): Readonly<
  Record<AccessRole, readonly Permission[]>
> {
  return rolePermissions;
}
