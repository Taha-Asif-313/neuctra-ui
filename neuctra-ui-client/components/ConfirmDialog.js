"use client";

import { useState } from "react";
import { AlertDialog } from "@neuctra/ui";
import FormError from "@/components/account/FormError";

/**
 * Asks before something that cannot be undone. `ask` is null, or { title, description, confirmLabel, onConfirm }.
 * If onConfirm rejects, the dialog stays open and shows why.
 */
export default function ConfirmDialog({ ask, onClose }) {
  // The last question stays on screen while the dialog closes.
  const [shown, setShown] = useState(ask);
  const [error, setError] = useState("");
  if (ask && ask !== shown) {
    setShown(ask);
    setError("");
  }

  async function confirm() {
    setError("");
    try {
      await shown.onConfirm();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }

  return (
    <AlertDialog
      open={Boolean(ask)}
      onOpenChange={(open) => !open && onClose()}
      title={shown?.title}
      description={shown?.description}
      confirmLabel={shown?.confirmLabel}
      tone="destructive"
      iconVariant="solid"
      closeOnEscape
      closeOnOverlayClick
      onConfirm={confirm}
      overlayClassName="backdrop-blur-none"
      className="shadow-none"
      titleClassName="break-words"
    >
      {error && <FormError error={error} />}
    </AlertDialog>
  );
}
