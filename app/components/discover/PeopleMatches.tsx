"use client";

import { useState } from "react";
import { usePeopleSearch, groupByNetwork, type PeopleMatch } from "@/lib/hooks/search";
import { useConnectionStatus, profileDestination, needsPathView } from "@/lib/hooks/connection";
import { ApiError, SESSION_EXPIRED_COPY } from "@/lib/utils/api";
import { ConnectRequestModal } from "../connections/ConnectRequestModal";
import { ConnectionStatusAction } from "../connections/ConnectionStatusAction";
import { Avatar, Button, Card, EmptyState, Spinner } from "../ui";

/** Results of a natural-language search, people in your network first. */
export function PeopleMatches({ query }: { query: string }) {
  const { data: matches, isLoading, error } = usePeopleSearch(query);

  if (!query.trim()) {
    return (
      <EmptyState
        message="Describe who you are looking for"
        hint="Try a role, a skill or a company, then press Enter"
      />
    );
  }
  if (isLoading) return <div className="flex justify-center py-8"><Spinner /></div>;
  if (error) {
    return (
      <EmptyState
        message={error instanceof ApiError && error.isUnauthenticated
          ? SESSION_EXPIRED_COPY
          : "Search isn't working right now. Try again in a moment."}
      />
    );
  }
  if (!matches?.length) return <EmptyState message={`No one matches "${query}" yet`} />;

  const { inNetwork, outside } = groupByNetwork(matches);
  return (
    <div className="flex flex-col gap-4">
      {inNetwork.length > 0 && <MatchGroup title="In your network" matches={inNetwork} />}
      {outside.length > 0 && <MatchGroup title="Outside your network" matches={outside} />}
    </div>
  );
}

function MatchGroup({ title, matches }: { title: string; matches: PeopleMatch[] }) {
  return (
    <Card padding="none" header={`${title} (${matches.length})`}>
      <div className="divide-y divide-border">
        {matches.map((match) => <MatchRow key={match.id} match={match} />)}
      </div>
    </Card>
  );
}

function hopsLine({ hops }: PeopleMatch): string | null {
  if (hops === 1) return "In your connections";
  return hops === null ? null : `${hops} hops away`;
}

function MatchRow({ match }: { match: PeopleMatch }) {
  const [showConnectModal, setShowConnectModal] = useState(false);
  const status = useConnectionStatus(match.id);
  const subtitle = [match.title, match.location].filter(Boolean).join(" · ");
  const distance = hopsLine(match);

  return (
    <>
      <div className="flex items-center justify-between gap-3 py-3 px-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar src={match.icon} name={match.name} />
          <div className="min-w-0">
            <p className="font-mono text-sm text-fg truncate">{match.name}</p>
            {subtitle && <p className="font-mono text-xs text-fg-muted truncate">{subtitle}</p>}
            {distance && <p className="font-mono text-[10px] text-accent truncate">{distance}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ConnectionStatusAction
            status={status}
            targetName={match.name}
            onConnect={() => setShowConnectModal(true)}
          />
          <Button variant="secondary" size="md" href={profileDestination(match.user_id, match.hops)}>
            {needsPathView(match.hops) ? "View path" : "View profile"}
          </Button>
        </div>
      </div>

      {showConnectModal && (
        <ConnectRequestModal
          targetId={match.id}
          targetName={match.name}
          onClose={() => setShowConnectModal(false)}
        />
      )}
    </>
  );
}
