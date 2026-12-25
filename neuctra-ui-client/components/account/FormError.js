import { Callout } from "@neuctra/ui";

/** An error from the server. Callout's error type is already a role="alert" live region. */
export default function FormError({ error }) {
  if (!error) return null;
  return <Callout type="error" variant="soft">{error}</Callout>;
}
