"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconCrown, IconLoader2 } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth-client";
import { createSubscription } from "@/actions/user";
import { signInWithTelegram } from "@/components/auth/auth-dialoge";

/**
 * "Choose this plan" CTA.
 * - Signed out -> starts Telegram OIDC sign-in (returns to dashboard).
 * - Signed in  -> creates the PENDING_PAYMENT subscription on the
 *                 server (price snapshot from DB) and goes to checkout.
 */
export function SubscribeButton({
  planId,
  label = "Choose this plan",
  className,
}: {
  planId: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    if (!session?.user) {
      await signInWithTelegram();
      return;
    }
    setBusy(true);
    try {
      const result = await createSubscription(planId);
      if (!result.ok) {
        toast.add({ title: "Could not start checkout", description: result.error, type: "error" });
        return;
      }
      router.push(`/dashboard/subscriptions/${result.data.subscriptionId}/checkout`);
      router.refresh();
    } catch {
      toast.add({
        title: "Something went wrong",
        description: "Please try again in a moment.",
        type: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={busy || isPending}
      className={className}
    >
      {busy ? <IconLoader2 size={16} className="animate-spin" /> : <IconCrown size={16} />}
      {session?.user ? label : "Sign in with Telegram to subscribe"}
    </Button>
  );
}
