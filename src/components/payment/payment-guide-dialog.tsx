"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PAYMENT_GUIDE_HTML } from "@/lib/constants";

/** Opens the telebirr payment guide (PAYMENT_GUIDE_HTML from constants). */
export function PaymentGuideDialog({
  amountLabel,
}: {
  amountLabel?: string;
}) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button type="button" variant="outline" size="sm">
            Payment guide
          </Button>
        }
      />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>How to pay with telebirr</DialogTitle>
          <DialogDescription>
            {amountLabel
              ? `Pay ${amountLabel} outside the app, then come back and verify.`
              : "Pay outside the app, then come back and verify."}
          </DialogDescription>
        </DialogHeader>
        <div
          className="max-h-[60vh] space-y-3 overflow-y-auto text-sm leading-relaxed text-muted-foreground [&_li]:ml-5 [&_li]:list-decimal [&_strong]:text-foreground"
          dangerouslySetInnerHTML={{ __html: PAYMENT_GUIDE_HTML }}
        />
      </DialogContent>
    </Dialog>
  );
}
