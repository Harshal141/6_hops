"use client";

import { useState } from "react";
import { Button, Modal } from "../ui";
import { useConnections, useDisconnect } from "@/lib/hooks/connection";
import { describeError } from "@/lib/utils/api";

interface ConnectedActionProps {
  /** Internal UUID of the person on the profile. */
  userId: string;
  name: string;
}

/**
 * The "Connected" state on someone's profile. Tapping it offers to remove the connection,
 * like Instagram's Following → Unfollow. Removal lives here, one level deep, so the
 * dashboard list never shows a destructive button.
 */
export function ConnectedAction({ userId, name }: ConnectedActionProps) {
  const [confirming, setConfirming] = useState(false);
  const { data: connections } = useConnections();
  const disconnect = useDisconnect();
  const connection = connections?.find((c) => c.other_id === userId);

  const handleRemove = async () => {
    if (!connection) return;
    try {
      await disconnect.mutateAsync(connection.id);
      setConfirming(false);
    } catch {
      // surfaced below — mutateAsync rejects, so this must be caught
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setConfirming(true)} ariaLabel={`Connected with ${name}. Manage`}>
        ✓ Connected
      </Button>

      <Modal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        title="Remove connection?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRemove} loading={disconnect.isPending} disabled={!connection}>
              Remove
            </Button>
          </>
        }
      >
        <p className="font-mono text-sm text-neutral-600">
          {name} will no longer be in your connections, and people reached through them may drop out of your network.
        </p>
        {disconnect.isError && (
          <p className="font-mono text-xs text-red-500 mt-2">{describeError(disconnect.error)}</p>
        )}
      </Modal>
    </>
  );
}
