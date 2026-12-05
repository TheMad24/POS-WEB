# Foundation rules
1. Money is stored as integers in the smallest currency unit. Never floats.
2. Dates are stored in UTC. Convert for display only.
3. Nothing important is hard-deleted. Use an `active` flag (soft delete).
4. Sales are never edited. Fix mistakes with returns or voids.
5. Stock is never edited directly. Only through stock movements.
6. API response shape:
   - success: { success: true, data }
   - failure: { success: false, error: { code, message, details } }
7. Naming: collections plural, fields camelCase, routes kebab-case.
8. Roles: admin, salesman, merchant, ecomSalesman, customer. A user can hold several.
9. Permissions are enforced on the server. The UI only hides things.

## Catalog and stock rules (v1.0)
- Money is an integer in whole currency units. No decimals.
- A Product groups Variants. The Variant (size + color + barcode) is what is sold and counted.
- Barcode is a string, unique across all variants.
- promoPrice must be lower than sellPrice. Promos can have an end date.
- The price used in a sale is the effective price, copied into the sale at that moment.
- Variant.stock is a cached total. Only the stock service changes it, and every change writes a StockMovement.
- StockMovements are never edited or deleted.
- costPrice is removed from every API response unless the user is an admin.
- Categories and products are deactivated, never deleted.