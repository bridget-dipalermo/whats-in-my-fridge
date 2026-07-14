export default function ItemRow({
  name,
  quantity,
  meta,
  stale,
  action,
  actionLabel,
}: {
  name: string;
  quantity: string | null;
  meta: string;
  stale?: boolean;
  action?: () => Promise<void>;
  actionLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="min-w-0">
        <p className="font-medium text-slate-900 truncate">
          {name}
          {quantity ? <span className="text-slate-400 font-normal"> · {quantity}</span> : null}
          {stale && (
            <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-normal text-orange-700 align-middle">
              use it up
            </span>
          )}
        </p>
        <p className="text-xs text-slate-500">{meta}</p>
      </div>
      {action && actionLabel && (
        <form action={action}>
          <button
            type="submit"
            className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            {actionLabel}
          </button>
        </form>
      )}
    </div>
  );
}
