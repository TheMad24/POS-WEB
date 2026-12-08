const label = import.meta.env.VITE_CURRENCY_LABEL ?? "";
const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

// Money is whole units (see docs/rules.md)
export const formatMoney = (n) => `${number.format(n)}${label ? ` ${label}` : ""}`;
export const formatDateTime = (d) => new Date(d).toLocaleString();