import type { StaffRole } from "./admin-validation.ts";
import { informationPages, isInformationPage } from "./information-pages.ts";
import { isJournalSlug } from "./journal.ts";

export const STAFF_AUTH_REQUIRED = "wons:staff-auth-required";
export const STAFF_ACCESS_CHANGED = "wons:staff-access-changed";

export function isAdminPath(path: string) {
  return path === "/admin" || path.startsWith("/admin/");
}
export function ownerSection(path: string) {
  return ["/admin/team", "/admin/activity", "/admin/orders", "/admin/storefront", "/admin/materials", "/admin/information", "/admin/journal"].some(section => path === section || path.startsWith(section + "/"));
}
function informationId(path: string) {
  const id = path.startsWith("/admin/information/") ? path.slice("/admin/information/".length) : null;
  return isInformationPage(id) ? id : null;
}
export function canOpenAdminSection(role: StaffRole, path: string) {
  return !ownerSection(path) || role === "owner";
}
export function adminNextPath(value: unknown, role?: StaffRole): string {
  if (typeof value !== "string" || /[\\\u0000-\u001f\u007f]/.test(value)) return "/admin";
  const path = value.split(/[?#]/)[0].replace(/\/$/, "");
  const allowed = ["/admin", "/admin/products", "/admin/products/new", "/admin/team", "/admin/activity", "/admin/orders", "/admin/customers", "/admin/storefront", "/admin/materials", "/admin/discount-events", "/admin/journal", "/admin/journal/new"].includes(path)
    || (path.startsWith("/admin/journal/") && isJournalSlug(path.slice("/admin/journal/".length)))
    || informationId(path) !== null
    || /^\/admin\/products\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(path);
  if (!allowed) return "/admin";
  return role && !canOpenAdminSection(role, path) ? "/admin/products" : path;
}
export function adminLoginPath(path: string) {
  return "/admin/login?next=" + encodeURIComponent(adminNextPath(path));
}
export function adminSectionName(path: string) {
  const id = informationId(path);
  if (id) return informationPages[id].label;
  if (path === "/admin/discount-events") return "Discount events";
  if (path === "/admin/activity") return "Activity history";
  if (path === "/admin/materials") return "MATERIALS & COLOUR";
  if (path === "/admin/storefront") return "Storefront images";
  if (path === "/admin/orders") return "Orders";
  if (path === "/admin/customers") return "Customers";
  if (path === "/admin/team") return "Team & access";
  if (path === "/admin/journal/new") return "New article";
  if (path.startsWith("/admin/journal/")) return "Edit article";
  if (path === "/admin/journal") return "WONS Journal";
  if (path === "/admin/products/new") return "New product";
  if (path.startsWith("/admin/products/")) return "Edit product";
  if (path === "/admin/products") return "Products";
  return "Overview";
}
export function staffRoleLabel(role: StaffRole) {
  return role === "owner" ? "Owner" : "Marketing Editor";
}
export function adminNavigation(role: StaffRole) {
  const items = [
    { href: "/admin", label: "Overview", group: "Store operations" },
    { href: "/admin/products", label: "Products", group: "Store operations" },
    { href: "/admin/discount-events", label: "Discount events", group: "Store operations" },
    { href: "/admin/customers", label: "Customers", group: "Store operations" },
  ];
  return role === "owner" ? [...items,
    { href: "/admin/orders", label: "Orders", group: "Store operations" },
    { href: "/admin/storefront", label: "Storefront images", group: "Owner tools" },
    { href: "/admin/materials", label: "MATERIALS & COLOUR", group: "Owner tools" },
    { href: "/admin/journal", label: "WONS Journal", group: "Owner tools" },
    ...Object.entries(informationPages).map(([id, { label }]) => ({ href: `/admin/information/${id}`, label, group: "Owner tools" })),
    { href: "/admin/team", label: "Team & access", group: "Owner tools" },
    { href: "/admin/activity", label: "Activity history", group: "Owner tools" },
  ] : items;
}
