import JsonLd from "@/components/JsonLd";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { breadcrumbSchema } from "@/lib/seo/schemas/breadcrumbSchema";
import { techArticleSchema } from "@/lib/seo/schemas/techArticleSchema";
import { faqSchema } from "@/lib/seo/schemas/faqSchema";
import { effectsFaq } from "./faq";

const title = "Effects with Aceternity UI and React Bits - Neuctra UI";
const description =
  "Add animated backgrounds, text effects, hover effects and scroll motion from Aceternity UI and React Bits to a Neuctra UI project, while keeping the Neuctra theme and components.";

export const metadata = buildMetadata({
  title,
  description,
  keywords:
    "Neuctra UI effects, Aceternity UI, React Bits, shadcn registry, animated background React, text animation React, Tailwind CSS v4 effects, Neuctra UI MCP",
  path: "/docs/effects",
});

export default function Layout({ children }) {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { label: "Home", path: "/" },
            { label: "Docs", path: "/docs" },
            { label: "Effects", path: "/docs/effects" },
          ]),
          techArticleSchema({ name: title, description, path: "/docs/effects" }),
          faqSchema(effectsFaq),
        ]}
      />
      {children}
    </>
  );
}
