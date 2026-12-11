"use client";

import { Button } from "@/components/ui/Button";
import type { ComponentProps } from "react";

// Bouton de formulaire qui demande confirmation avant d'envoyer
export default function ConfirmButton({
  message,
  ...props
}: { message: string } & ComponentProps<typeof Button>) {
  return (
    <Button
      {...props}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    />
  );
}
