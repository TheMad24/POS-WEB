import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div>
      <h1 className="text-xl font-semibold">Page not found</h1>
      <Link to="/" className="mt-2 inline-block text-sm underline">Back to the start</Link>
    </div>
  );
}