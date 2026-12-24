import { Badge, EmptyState, Price, Table, TBody, TD, TH, THead, TRow } from "@neuctra/ui";
import { finance } from "./finance.server";

const STATUS_VARIANT = { paid: "solid", draft: "outline" };

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";

/**
 * Server component: reads invoices with the server key, renders with Neuctra UI.
 */
export default async function InvoiceTable({ title = "Invoices", currency = "USD", invoiceHref }) {
  const invoices = await finance.invoices.list();

  return (
    <section aria-labelledby="invoices-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h2 id="invoices-heading" className="text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>

      {invoices.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No invoices yet" description="Invoices you create appear here." />
        </div>
      ) : (
        <Table className="mt-6" hoverable>
          <THead>
            <TRow>
              <TH>Invoice</TH>
              <TH>Customer</TH>
              <TH>Status</TH>
              <TH>Due date</TH>
              <TH className="text-right">Amount due</TH>
            </TRow>
          </THead>
          <TBody>
            {invoices.map((invoice) => (
              <TRow key={invoice.id ?? invoice.number}>
                <TD className="font-medium text-foreground">
                  {invoiceHref ? (
                    <a href={invoiceHref(invoice)} className="text-primary underline-offset-4 hover:underline">
                      {invoice.number}
                    </a>
                  ) : (
                    invoice.number
                  )}
                </TD>
                <TD className="text-secondary">{invoice.customer?.name ?? "—"}</TD>
                <TD>
                  <Badge text={invoice.status} size="sm" variant={STATUS_VARIANT[invoice.status] ?? "soft"} />
                </TD>
                <TD className="text-secondary">{formatDate(invoice.dueDate)}</TD>
                <TD className="text-right">
                  <Price value={Number(invoice.due ?? 0)} currency={invoice.currency ?? currency} size="sm" />
                </TD>
              </TRow>
            ))}
          </TBody>
        </Table>
      )}
    </section>
  );
}
