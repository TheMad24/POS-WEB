// Turns any API or network error into one readable sentence
export function errorMessage(err) {
  const e = err?.response?.data?.error;

  if (!e) {
    return err?.code === "ERR_NETWORK" ? "Cannot reach the server" : "Something went wrong";
  }

  if (e.code === "VALIDATION_ERROR" && e.details && typeof e.details === "object") {
    const first = Object.entries(e.details)[0];
    if (first) return `${first[0]}: ${Array.isArray(first[1]) ? first[1][0] : first[1]}`;
  }
  return e.message || "Something went wrong";
}