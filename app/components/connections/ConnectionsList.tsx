"use client";

import Link from "next/link";
import { Avatar, EmptyState } from "../ui";
import { useConnections, type Connection } from "@/lib/hooks/connection";
import { ApiError } from "@/lib/utils/api";

export function ConnectionsList() {
  const { data: connections, isLoading, isError, error } = useConnections();
  const list = connections ?? [];

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-neutral-200 flex flex-col h-full">
      <div className="px-4 py-4 border-b border-neutral-200">
        <h3 className="font-mono font-semibold text-neutral-800 flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full" />
          Connections
        </h3>
        <p className="text-xs font-mono text-neutral-400 mt-1">People you know directly</p>
        {!isLoading && !isError && (
          <p className="text-xs font-mono text-neutral-400 mt-2">{list.length} total</p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && <EmptyState message="Loading..." />}

        {isError && <ListError error={error} />}

        {!isLoading && !isError && list.length === 0 && (
          <EmptyState
            message="No connections yet"
            hint="Search for someone in Discover to send your first request"
          />
        )}

        {!isLoading &&
          !isError &&
          list.map((connection) => <ConnectionRow key={connection.id} connection={connection} />)}
      </div>
    </div>
  );
}

function ListError({ error }: { error: unknown }) {
  if (error instanceof ApiError && error.isUnauthenticated) {
    return <EmptyState message="Your session expired" hint="Reload the page to sign in again" />;
  }
  if (error instanceof ApiError && error.isBackendUnavailable) {
    return <EmptyState message="Backend unavailable" hint="The API is not responding" />;
  }
  return <EmptyState message="Could not load connections" />;
}

/** The whole row opens their profile. Removing a connection lives there (ConnectedAction). */
function ConnectionRow({ connection }: { connection: Connection }) {
  return (
    <Link
      href={`/profile/${connection.other_user_id}`}
      className="group flex items-center gap-3 py-3 px-4 border-b border-neutral-100 last:border-b-0
               hover:bg-neutral-50 transition-colors"
    >
      <Avatar src={connection.other_icon} name={connection.other_name} />
      <div className="min-w-0 flex-1">
        <p className="font-mono text-sm text-neutral-800 truncate">{connection.other_name}</p>
        <p className="font-mono text-xs text-neutral-400 truncate">
          {connection.other_title || connection.other_user_id}
        </p>
      </div>
      <span aria-hidden className="font-mono text-neutral-300 group-hover:text-neutral-500 transition-colors shrink-0">
        ›
      </span>
    </Link>
  );
}
