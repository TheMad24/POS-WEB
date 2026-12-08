import { ROLES } from "./roles";

const { ADMIN, SALESMAN, ECOM_SALESMAN } = ROLES;

// One list drives the sidebar. The server still enforces every permission.
export const NAV = [
  { to: "/counter", label: "Counter", roles: [ADMIN, SALESMAN] },
  { to: "/sales", label: "Sales", roles: [ADMIN, SALESMAN] },
  { to: "/stock", label: "Stock", roles: [ADMIN, SALESMAN, ECOM_SALESMAN] },
  { to: "/products", label: "Products", roles: [ADMIN] },
  { to: "/categories", label: "Categories", roles: [ADMIN] },
  { to: "/reports", label: "Daily summary", roles: [ADMIN, SALESMAN] },
];