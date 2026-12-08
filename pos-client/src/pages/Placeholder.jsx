import { useToast } from "../ui/useToast";
import { formatMoney } from "../lib/format";

export default function Placeholder({ title }) {
  const toast = useToast();
  return (
    <div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-slate-600">Coming soon.</p>

      {/* temporary dev helpers */}
      <p className="mt-4 text-sm text-slate-500">Sample amount: {formatMoney(7500)}</p>
      <div className="mt-2 flex gap-2">
        <button onClick={() => toast.success("It worked")} className="rounded bg-green-600 px-3 py-1 text-sm text-white">
          Test success
        </button>
        <button onClick={() => toast.error("Something failed")} className="rounded bg-red-600 px-3 py-1 text-sm text-white">
          Test error
        </button>
      </div>
    </div>
  );
}