import Link from "next/link";
import { switchMember } from "@/lib/current-member";

export default function TopBar({ member }: { member: { name: string; color: string } | null }) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-semibold text-slate-900">
          🧊 Our Fridge
        </Link>
        {member ? (
          <form action={switchMember} className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: member.color }} />
              {member.name}
            </span>
            <button type="submit" className="text-xs text-slate-400 underline underline-offset-2">
              switch
            </button>
          </form>
        ) : (
          <span className="text-xs text-slate-400">not signed in</span>
        )}
      </div>
      <nav className="max-w-2xl mx-auto px-4 pb-2 flex gap-4 text-sm">
        <Link href="/shopping" className="text-slate-600 hover:text-slate-900">
          I&apos;m Shopping
        </Link>
        <Link href="/shopping-list" className="text-slate-600 hover:text-slate-900">
          Need to Get
        </Link>
        <Link href="/fridge" className="text-slate-600 hover:text-slate-900">
          Fridge
        </Link>
        <Link href="/receipts/upload" className="text-slate-600 hover:text-slate-900">
          Log Receipt
        </Link>
      </nav>
    </header>
  );
}
