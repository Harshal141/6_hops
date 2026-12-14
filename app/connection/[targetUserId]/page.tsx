"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { GridBackground, Navbar, Footer } from "../../components";
import { ConnectRequestModal } from "../../components/connections/ConnectRequestModal";
import { Avatar, Button } from "../../components/ui";
import { ConnectionStatusAction } from "../../components/connections/ConnectionStatusAction";
import { usePathTo, useConnectionStatus, needsPathView } from "@/lib/hooks/connection";
import { ApiError } from "@/lib/utils/api";
import { degreeLabel } from "@/lib/utils/degree";

export default function ConnectionPathPage() {
  const params = useParams();
  const router = useRouter();
  const targetUserId = params.targetUserId as string;

  const { data, isLoading, error } = usePathTo(targetUserId);
  // `targetUserId` is the slug from the URL — connection caches key off the
  // internal UUID, so status has nothing to match against until the path
  // response resolves the target's actual id.
  const targetId = data?.path[data.path.length - 1]?.id ?? "";
  const status = useConnectionStatus(targetId);
  const [showConnectModal, setShowConnectModal] = useState(false);

  // The path view has nothing to add below the threshold (e.g. someone who's
  // already a direct connection) — send those straight to the profile instead,
  // regardless of how this page was reached.
  useEffect(() => {
    if (data && !needsPathView(data.hops)) {
      router.replace(`/profile/${targetUserId}`);
    }
  }, [data, targetUserId, router]);

  if (isLoading) return <Shell><span className="font-mono text-neutral-400">Loading...</span></Shell>;

  if (error) {
    const noPath = error instanceof ApiError && error.status === 404;
    return (
      <Shell>
        <div className="text-center">
          <span className="font-mono text-neutral-400 block mb-4">
            {noPath
              ? "No path to this person within 6 hops"
              : "Backend unavailable"}
          </span>
          <Link
            href="/dashboard"
            className="font-mono text-sm text-neutral-600 hover:text-neutral-800 underline"
          >
            Back to dashboard
          </Link>
        </div>
      </Shell>
    );
  }

  if (!data || !needsPathView(data.hops)) return null;

  const { hops, path } = data;
  const target = path[path.length - 1];
  const intermediaries = path.slice(1, -1);
  const firstName = target.name?.split(" ")[0] ?? target.name;

  return (
    <GridBackground>
      <Navbar />
      <main className="flex-1 px-4 sm:px-8 py-6 overflow-auto">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 font-mono text-sm text-neutral-500 hover:text-neutral-800 mb-6 transition-colors"
          >
            <span>←</span> Back to dashboard
          </Link>

          {/* ── Who you are trying to reach: the subject of the page, so it leads ── */}
          <div className="bg-white/90 backdrop-blur-sm border border-neutral-200 p-4 sm:p-8">
            <div className="flex items-start gap-4 sm:gap-6">
              <Avatar src={target.icon} name={target.name} size="xl" tone="target" />
              <div className="flex-1 min-w-0">
                <h1 className="font-mono font-bold text-xl sm:text-3xl text-neutral-800 truncate">
                  {target.name}
                </h1>
                <p className="font-mono text-sm sm:text-base text-neutral-500 mt-1 truncate">
                  {target.title ? `${target.title} · ` : ""}
                  {degreeLabel(hops)}
                </p>

                <div className="flex items-center gap-2 flex-wrap mt-4 sm:mt-5">
                  <ConnectionStatusAction
                    status={status}
                    targetName={target.name}
                    onConnect={() => setShowConnectModal(true)}
                  />
                  <Button variant="secondary" href={`/profile/${target.user_id}`}>
                    View profile
                  </Button>
                </div>
              </div>
            </div>

            {/* ── How to get there ── */}
            <div className="mt-6 sm:mt-8 pt-6 border-t border-neutral-200">
              <h2 className="font-mono font-semibold text-sm text-neutral-800 mb-4">How to reach {firstName}</h2>

              <div className="flex items-center overflow-x-auto pb-4 px-1">
                {path.map((person, index) => {
                  const isTarget = index === path.length - 1;
                  return (
                    <div key={person.id} className="flex items-center">
                      <div className="flex flex-col items-center">
                        <Avatar
                          src={person.icon}
                          name={person.name}
                          size="lg"
                          tone={index === 0 ? "self" : isTarget ? "target" : "default"}
                        />
                        <p
                          className={`mt-2 max-w-[80px] sm:max-w-[100px] truncate font-mono text-xs ${
                            isTarget ? "font-semibold text-neutral-800" : "text-neutral-500"
                          }`}
                        >
                          {index === 0 ? "You" : person.name?.split(" ")[0]}
                        </p>
                      </div>

                      {!isTarget && <div className="w-8 sm:w-12 h-px bg-neutral-300 mx-2 sm:mx-3 -mt-6" />}
                    </div>
                  );
                })}
              </div>

              <ol className="space-y-3 mt-2">
                {intermediaries.map((person, index) => {
                  const next = path[index + 2];
                  return (
                    <li key={person.id} className="flex items-start gap-3 font-mono text-sm text-neutral-600">
                      <span className="border border-neutral-300 text-neutral-500 w-6 h-6 flex items-center justify-center text-xs shrink-0">
                        {index + 1}
                      </span>
                      <span className="pt-0.5">
                        Ask <span className="font-semibold text-neutral-800">{person.name}</span>
                        {index === 0 && <span className="text-neutral-400"> (your connection)</span>} to
                        introduce you to <span className="font-semibold text-neutral-800">{next.name}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {showConnectModal && (
        <ConnectRequestModal
          targetId={target.id}
          targetName={target.name}
          onClose={() => setShowConnectModal(false)}
        />
      )}
    </GridBackground>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <GridBackground>
      <Navbar />
      <main className="flex-1 flex items-center justify-center">{children}</main>
      <Footer />
    </GridBackground>
  );
}
