"use client";

import ModeProps from "@/components/docs/ModeProps";
import datePickerModes from "@/lib/modeProps/DatePicker.json";
import Link from "next/link";
import { useState } from "react";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import { DatePicker, Calendar } from "@neuctra/ui";
import CodeBlock from "@/components/CodeBlock";
import { Accessibility } from "lucide-react";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const datePickerFaq = buildComponentFaq("DatePicker", {
  sizes: ["sm", "md", "lg"],
});

const ControlledDemo = () => {
  const [date, setDate] = useState(null);
  return (
    <div className="w-full max-w-60">
      <DatePicker
        label="Due date"
        value={date}
        onChange={setDate}
        clearable
        helperText={date ? date.toDateString() : "No date selected"}
      />
    </div>
  );
};

const RangeModeDemo = () => {
  const [range, setRange] = useState({});
  return (
    <div className="w-full max-w-sm">
      <DatePicker
        mode="range"
        label="Stay"
        value={range}
        onChange={setRange}
        clearable
      />
    </div>
  );
};

const DateTimeModeDemo = () => {
  const [when, setWhen] = useState(null);
  return (
    <div className="w-full max-w-xs">
      <DatePicker
        mode="datetime"
        label="Meeting"
        value={when}
        onChange={setWhen}
        minuteStep={15}
        clearable
      />
    </div>
  );
};

const DatePickerDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 text-foreground">
            DatePicker & Calendar Component
          </h1>

          <p className="text-sm text-foreground leading-relaxed max-w-3xl">
            A dependency-free date picker: an Input-style trigger opening a
            popover Calendar. The Calendar is also exported standalone for
            inline use.
          </p>
        </header>

        {/* Import */}
        <section>
          <h2 className="text-xl sm:text-2xl font-semibold mb-3 text-foreground">
            Import
          </h2>
          <CodeBlock code={`import { DatePicker, Calendar } from "@neuctra/ui";`} />
        </section>

        {/* Modes */}
        <section id="modes" aria-labelledby="DatePicker-modes">
          <h2
            id="DatePicker-modes"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Modes
          </h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
            The <code>mode</code> prop switches what DatePicker picks. Every mode opens the same Calendar popover.
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            <code>{`mode="range"`}</code>
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use range mode for a start and end date, such as a hotel stay or a report period. The value is <code>{`{ from, to }`}</code>.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`const [range, setRange] = useState({});

<DatePicker
  mode="range"
  label="Stay"
  value={range}
  onChange={setRange}
  clearable
/>`}
            previewContent={
              <div className="flex w-full py-4">
                <RangeModeDemo />
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/date-range-picker" className="text-primary font-medium underline">
              DateRangePicker
            </Link>
            .
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            <code>{`mode="datetime"`}</code>
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use datetime mode when the time matters too, such as booking a meeting. The value is one Date.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`const [when, setWhen] = useState(null);

<DatePicker
  mode="datetime"
  label="Meeting"
  value={when}
  onChange={setWhen}
  minuteStep={15}
  clearable
/>`}
            previewContent={
              <div className="flex w-full py-4">
                <DateTimeModeDemo />
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/date-time-picker" className="text-primary font-medium underline">
              DateTimePicker
            </Link>
            .
          </p>
          <ModeProps component="DatePicker" modes={datePickerModes} />
        </section>

        {/* Example: DatePicker - Basic Usage */}
        <section>
          <h2 className="text-xl sm:text-2xl font-semibold mb-2 text-foreground">
            DatePicker - Basic Usage
          </h2>
          <CodePreviewBlock
            language="jsx"
            code={`const [date, setDate] = useState(null);

<DatePicker
  label="Due date"
  value={date}
  onChange={setDate}
  clearable
/>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <ControlledDemo />
              </div>
            }
          />
        </section>

        {/* Example: Ranges & Disabled Dates */}
        <section>
          <h2 className="text-xl sm:text-2xl font-semibold mb-2 text-foreground">
            Ranges & Disabled Dates
          </h2>
          <p className="text-sm text-secondary mb-4 max-w-3xl">
            Constrain with minDate/maxDate or an isDateDisabled callback
            (e.g. weekends).
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<DatePicker
  label="Delivery date"
  calendarProps={{
    minDate: new Date(),
    isDateDisabled: (d) => d.getDay() === 0 || d.getDay() === 6,
  }}
  helperText="Weekdays only, starting today"
/>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <div className="w-full max-w-60">
                  <DatePicker
                    label="Delivery date"
                    calendarProps={{
                      minDate: new Date(),
                      isDateDisabled: (d) =>
                        d.getDay() === 0 || d.getDay() === 6,
                    }}
                    helperText="Weekdays only, starting today"
                  />
                </div>
              </div>
            }
          />
        </section>

        {/* Example: Inline Calendar */}
        <section>
          <h2 className="text-xl sm:text-2xl font-semibold mb-2 text-foreground">
            Inline Calendar
          </h2>
          <p className="text-sm text-secondary mb-4 max-w-3xl">
            Use Calendar directly when the grid should always be visible.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Calendar
  defaultValue={new Date()}
  weekStartsOn={1}
  onChange={(d) => console.log(d)}
/>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <div className="rounded-xl border border-border bg-card p-3">
                  <Calendar defaultValue={new Date()} weekStartsOn={1} />
                </div>
              </div>
            }
          />
        </section>

        {/* Props Table */}
        <section>
          <h2 className="text-xl sm:text-2xl font-semibold mb-2 text-foreground">
            Props
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            All available props for the DatePicker & Calendar component.
          </p>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th scope="col" className="text-left p-3">
                    Prop
                  </th>
                  <th scope="col" className="text-left p-3">
                    Type
                  </th>
                  <th scope="col" className="text-left p-3">
                    Default
                  </th>
                  <th scope="col" className="text-left p-3">
                    Description
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    mode
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    &quot;single&quot; | &quot;range&quot; | &quot;datetime&quot;
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">&quot;single&quot;</td>
                  <td className="p-3">What the picker selects. range takes DateRangePicker props (value: &#123; from?, to? &#125;, months, presets); datetime takes DateTimePicker props (value: Date | null, minuteStep, hour12).</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    value / defaultValue
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    Date | null
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    null
                  </td>
                  <td className="p-3">
                    Controlled / uncontrolled selection (both components)
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    onChange
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    (date) =&gt; void
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    DatePicker: Date | null · Calendar: Date
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    placeholder
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    "Pick a date"
                  </td>
                  <td className="p-3">Trigger text while empty</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    formatDate
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    (date: Date) =&gt; string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    toLocaleDateString
                  </td>
                  <td className="p-3">Display formatting</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    disabled
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    boolean
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    false
                  </td>
                  <td className="p-3">Disables the trigger</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    clearable
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    boolean
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    false
                  </td>
                  <td className="p-3">
                    Inline clear button while a date is set
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    calendarProps
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    Omit&lt;CalendarProps, "value" | "defaultValue" | "onChange" | "className"&gt;
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    minDate, maxDate, isDateDisabled, weekStartsOn, locale…
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    label / error / helperText
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Standard field furniture</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    size
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    "sm" | "md" | "lg"
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    "md"
                  </td>
                  <td className="p-3">Trigger height</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.weekStartsOn
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    0 | 1
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">1</td>
                  <td className="p-3">Sunday- or Monday-first weeks</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.locale
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    browser
                  </td>
                  <td className="p-3">Locale for month/weekday names</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    wrapperClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the outermost wrapper.</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    labelClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the field label.</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    iconClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the calendar icon in the trigger.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    textClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the displayed date text.</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    clearButtonClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the clear button.</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    clearIconClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the icon inside the clear button.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    panelClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the popover panel containing the calendar.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    helperClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the helper/error text below the trigger.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.headerClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the month header row (prev/next buttons and
                    label).
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.navButtonClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the previous/next month buttons.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.monthLabelClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the current month/year label.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.weekdaysClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the weekday header row.</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.weekdayClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles each weekday header cell.</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.daysClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the day grid container.</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    Calendar.dayClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles each individual day cell.</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    id
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Id applied to the trigger button.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Accessibility */}
        <section>
          <h2 className="flex items-center gap-2 text-xl sm:text-2xl font-semibold mb-3 text-foreground">
            <Accessibility className="text-primary" size={22} />
            Accessibility
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-secondary">
            <li>
              The trigger exposes aria-haspopup="dialog" / aria-expanded; the
              panel is a labelled dialog closed by Escape or outside click.
            </li>
            <li>
              Every day button has a full-date aria-label; today is marked
              aria-current and the selection aria-pressed.
            </li>
            <li>
              The month grid always renders six rows, so the popover height
              never jumps while navigating.
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={datePickerFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default DatePickerDocs;
