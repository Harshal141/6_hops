import Link from "next/link";
import { Avatar } from "../ui";
import { degreeLabel } from "@/lib/utils/degree";

interface ConnectionItemProps {
  name: string;
  title: string | null;
  icon?: string | null;
  /** Shortest hop distance from you — always >= 2 for indirect connections */
  hops: number;
  /** Your 1st-degree connection that starts the shortest path */
  viaName: string;
  /** Links through to the full path view */
  href: string;
}

export function ConnectionItem({ name, title, icon, hops, viaName, href }: ConnectionItemProps) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-2 py-3 px-4 hover:bg-neutral-50
               transition-colors border-b border-neutral-100 last:border-b-0"
    >
      <div className="flex items-center gap-3 min-w-0">
        <Avatar src={icon} name={name} />
        <div className="min-w-0">
          <p className="font-mono text-sm text-neutral-800 truncate">
            {name}
            <span className="text-neutral-400"> · {degreeLabel(hops)}</span>
          </p>
          {title && <p className="font-mono text-xs text-neutral-500 truncate">{title}</p>}
          <p className="font-mono text-xs text-neutral-400 truncate">via {viaName}</p>
        </div>
      </div>
      <span aria-hidden className="font-mono text-neutral-300 group-hover:text-neutral-500 transition-colors shrink-0">
        ›
      </span>
    </Link>
  );
}
