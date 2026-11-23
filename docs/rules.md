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