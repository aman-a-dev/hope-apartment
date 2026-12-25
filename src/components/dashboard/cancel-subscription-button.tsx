"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconLoader2, IconX } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cancelSubscription } from "@/actions/user";

export function CancelSubscriptionButton({
  subscriptionId,
}: {
  subscriptionId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    if (!window.confirm("Cancel this subscription? You can resubscribe later from the plans page.")) {
      return;
    }
    setBusy(true);
    const result = await cancelSubscription(subscriptionId);
    setBusy(false);
    if (!result.ok) {
      toast.add({ title: "Could not cancel", description: result.error, type: "error" });
      return;
    }
    toast.add({ title: "Subscription cancelled", type: "success" });
    router.refresh();
  };

  return (
    <Button type="button" variant="destructive" onClick={onClick} disabled={busy} className="rounded-full">
      {busy ? <IconLoader2 size={15} className="animate-spin" /> : <IconX size={15} />}
      Cancel subscription
    </Button>
  );
}
