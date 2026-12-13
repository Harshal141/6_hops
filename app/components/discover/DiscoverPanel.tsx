"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchUsers, useHopsTo, profileDestination, needsPathView, type SearchUser } from "@/lib/hooks/connection";
import { ConnectRequestModal } from "../connections/ConnectRequestModal";
import { Avatar, Button, Input } from "../ui";
import { PeopleMatches } from "./PeopleMatches";
import { ConnectionStatusAction } from "../connections/ConnectionStatusAction";
import { ApiError, SESSION_EXPIRED_COPY } from "@/lib/utils/api";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";

type SearchMode = "name" | "people";

export function DiscoverPanel() {
  const [mode, setMode] = useState<SearchMode>("name");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery);
  // "By what they do" runs on Enter, not while typing: each search is a paid embedding call
  const [submittedQuery, setSubmittedQuery] = useState("");

  // name search only runs in name mode; PeopleMatches owns the other query
  const { data: results, isLoading, error } = useSearchUsers(mode === "name" ? debouncedQuery : "");

  return (
    <div className="w-full max-w-4xl">
      {/* Header Section */}
      <div className="mb-6">
        <h2 className="font-mono text-lg font-semibold text-neutral-800 mb-1">
          Discover connections
        </h2>
        <p className="font-mono text-sm text-neutral-500">
          Search for people to connect with
        </p>
      </div>

      {/* Search Section */}
      <div className="bg-white border border-neutral-200 p-4 mb-4">
        <div className="flex gap-2 mb-3">
          <Button variant={mode === "name" ? "primary" : "secondary"} size="sm" onClick={() => setMode("name")}>
            By name
          </Button>
          <Button variant={mode === "people" ? "primary" : "secondary"} size="sm" onClick={() => setMode("people")}>
            By what they do
          </Button>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (mode === "people") setSubmittedQuery(searchQuery.trim());
          }}
        >
          <Input
            label={mode === "name" ? "Search by name" : "Describe who you need, then press Enter"}
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={mode === "name" ? "Enter a name to search..." : "Backend engineer who has scaled Kafka"}
            adornment={isLoading ? <span className="animate-spin inline-block">&#9676;</span> : "⌕"}
          />
        </form>
      </div>

      {mode === "people" && <PeopleMatches query={submittedQuery} />}

      {/* Results Section */}
      {mode === "name" && debouncedQuery.trim() && results && results.length > 0 && (
        <div className="bg-white border border-neutral-200">
          <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50">
            <span className="font-mono text-sm text-neutral-600">
              Found{" "}
              <span className="font-semibold text-neutral-800">
                {results.length}
              </span>{" "}
              {results.length === 1 ? "person" : "people"}
            </span>
          </div>

          <div className="divide-y divide-neutral-100">
            {results.map((user) => (
              <SearchResultItem key={user.id} user={user} />
            ))}
          </div>
        </div>
      )}

      {/* Search failed: say so, rather than rendering nothing at all */}
      {mode === "name" && debouncedQuery.trim() && error && (
        <div className="bg-neutral-50 border border-neutral-200 border-dashed py-8 text-center">
          <p className="font-mono text-sm text-red-500">
            {error instanceof ApiError && error.isUnauthenticated
              ? SESSION_EXPIRED_COPY
              : "Search isn't working right now. Try again in a moment."}
          </p>
        </div>
      )}

      {/* No results */}
      {mode === "name" && debouncedQuery.trim() && !isLoading && results && results.length === 0 && (
        <div className="bg-neutral-50 border border-neutral-200 border-dashed py-8 text-center">
          <p className="font-mono text-sm text-neutral-500">
            No people found matching &quot;{debouncedQuery}&quot;
          </p>
        </div>
      )}

      {/* Empty State */}
      {mode === "name" && !debouncedQuery.trim() && (
        <div className="bg-neutral-50 border border-neutral-200 border-dashed py-12 text-center">
          <div className="text-4xl mb-3 opacity-30">&#9678;</div>
          <p className="font-mono text-sm text-neutral-500">
            Type a name to search for people
          </p>
          <p className="font-mono text-xs text-neutral-400 mt-1">
            Find people and send them connection requests
          </p>
        </div>
      )}
    </div>
  );
}

function SearchResultItem({ user }: { user: SearchUser }) {
  const [showConnectModal, setShowConnectModal] = useState(false);
  // is_connected already tells us "1 hop away" without waiting on the reachable
  // fetch; anyone else falls back to the graph-derived hop count.
  const reachableHops = useHopsTo(user.id);
  const hops = user.is_connected ? 1 : reachableHops;
  const showPath = needsPathView(hops);

  return (
    <>
      <div className="flex items-center justify-between gap-3 py-3 px-4 hover:bg-neutral-50 transition-colors">
        <div className="flex items-center gap-3 min-w-0">
          {/* Avatar */}
          <Avatar src={user.icon} name={user.name} />

          {/* Info */}
          <div className="min-w-0">
            <p className="font-mono text-sm text-neutral-800 truncate">{user.name}</p>
            {user.title && (
              <p className="font-mono text-xs text-neutral-500 truncate">{user.title}</p>
            )}
            {showPath && (
              <p className="font-mono text-[10px] text-blue-600 truncate">
                {hops} hops away · reachable via your network
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ConnectionStatusAction
            status={
              user.is_connected ? "connected" : user.pending_direction ?? "none"
            }
            targetName={user.name}
            onConnect={() => setShowConnectModal(true)}
          />

          <Link
            href={profileDestination(user.user_id, hops)}
            className="px-3 py-1.5 border border-neutral-300 font-mono text-xs text-neutral-600
                     hover:border-neutral-800 hover:text-neutral-800 transition-colors"
          >
            {showPath ? "View path" : "View profile"}
          </Link>
        </div>
      </div>

      {showConnectModal && (
        <ConnectRequestModal
          targetId={user.id}
          targetName={user.name}
          onClose={() => setShowConnectModal(false)}
        />
      )}
    </>
  );
}
