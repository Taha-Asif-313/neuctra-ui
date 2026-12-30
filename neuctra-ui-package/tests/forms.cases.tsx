import { useRef, useState, type FormEvent, type ReactNode } from "react";
import * as UI from "@lib";
import { say } from "./say";

/** Reports what a submit sends, files by name. */
const Form = ({ children }: { children: ReactNode }) => (
  <form
    id="form"
    onSubmit={(e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      say(Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, typeof v === "string" ? v : v.name])));
    }}
  >
    {children}
    <button type="submit">send</button>
    <button type="reset">reset</button>
  </form>
);
const options = [{ value: "a", label: "Aaa" }, { value: "b", label: "Bbb" }];
const files = (all: File[]) => say("files", all.map((f) => f.name));

export const cases: Record<string, () => ReactNode> = {
  F6: () => <UI.NumberInput onChange={(v) => say(v)} />,
  F7: () => <><UI.NumberInput step={0.1} defaultValue={0.1} /><UI.NumberInput step={0.1} defaultValue={0.25} /><UI.NumberInput step={1e-7} defaultValue={0} /></>,
  F8: () => <UI.NumberInput max={10} defaultValue={5} onBlur={() => say("blur")} onKeyDown={(e) => say(e.key)} />,
  F9: () => <Form><UI.NumberInput max={10} name="n" /></Form>,
  F10: () => <UI.NumberInput readOnly defaultValue={5} onChange={(v) => say(v)} />,
  F12() {
    const [disabled, setDisabled] = useState(false);
    return <><UI.FileUpload disabled={disabled} onFilesChange={files} /><button id="off" onClick={() => setDisabled(true)}>off</button></>;
  },
  F13: () => (
    <Form>
      <UI.PinInput name="pin" defaultValue="12" />
      <UI.TagInput name="tags" defaultValue={["x"]} />
      <UI.FileUpload name="file" />
      <UI.ColorPicker name="color" defaultValue="#ff0000" />
      <UI.Rating name="stars" defaultValue={3} />
      <UI.Rating label="Unnamed" defaultValue={2} />
      <UI.RadioGroup name="radio" options={options} selectedValue="b" />
      <UI.RadioGroup aria-label="Unnamed radios" options={options} selectedValue="a" />
    </Form>
  ),
  F13required: () => <Form><UI.RadioGroup required options={options} /></Form>,
  F14: () => (
    <Form>
      <UI.Input name="input" defaultValue="i" />
      <UI.Textarea name="area" defaultValue="t" maxLength={9} />
      <UI.NumberInput name="number" />
      <UI.Slider name="slider" defaultValue={30} aria-label="slider" />
      <UI.RangeSlider name={["min", "max"]} defaultValue={[20, 80]} />
      <UI.PinInput name="pin" />
      <UI.TagInput name="tags" />
      <UI.FileUpload name="file" onFilesChange={files} />
      <UI.ColorPicker name="color" defaultValue="#ff0000" showChannels={false} />
      <UI.Rating name="stars" />
      <UI.RadioGroup name="radio" options={options} defaultValue="a" />
      <UI.Checkbox name="check" label="Check" />
      <UI.Checkbox appearance="switch" name="switch" label="Switch" defaultChecked />
    </Form>
  ),
  F14controlled() {
    const [on, setOn] = useState(false);
    const [n, setN] = useState<number | null>(1);
    return <Form><UI.Checkbox name="check" label="Check" checked={on} onCheckedChange={setOn} /><UI.NumberInput name="n" value={n} onChange={setN} /></Form>;
  },
  F15() {
    const ref = useRef<HTMLInputElement>(null);
    const [n, setN] = useState(0);
    return <><UI.Input ref={ref} /><button onClick={() => { ref.current!.value = "saved@x.com"; setN(n + 1); }}>fill</button></>;
  },
  F16: () => (
    <Form>
      <UI.Checkbox name="one" checked readOnly aria-label="one" onCheckedChange={() => say("changed")} />
      <UI.Checkbox name="many" mode="group" options={options} selectedValues={["a"]} readOnly />
      <UI.Checkbox appearance="switch" name="switch" checked readOnly aria-label="switch" />
      <UI.Checkbox indeterminate readOnly aria-label="mixed" />
      <UI.Checkbox required readOnly aria-label="required" />
    </Form>
  ),
  F17: () => <Form><UI.Checkbox name="c" mode="group" required options={options} /></Form>,
  F18() {
    const [picked, setPicked] = useState<Record<string, boolean>>({});
    return (
      <Form>
        <UI.Checkbox name="one" label="One" />
        <UI.Checkbox name="many" mode="group" options={options} defaultValue={["a"]} />
        <UI.Checkbox appearance="switch" name="switch" label="Switch" />
        <UI.RadioGroup name="radio" options={options} />
        <UI.Checkbox label="Fixed" checked />
        <UI.Checkbox label="Picked" checked={picked.x} onCheckedChange={(x) => setPicked({ x })} />
        <button type="button" onClick={() => setPicked({})}>clear</button>
      </Form>
    );
  },
  F19: () => <UI.Rating defaultValue={3} onChange={(v) => say(v)} />,
  F20: () => <UI.Textarea submitOnEnter onSubmit={() => say("submit")} onKeyDown={() => say("key")} />,
  F21: () => <><UI.Textarea submitOnEnter onSubmit={() => say("submit")} /><UI.TagInput onChange={(t) => say(t)} /></>,
  F22: () => <UI.Textarea defaultValue="hello" maxLength={50} />,
  F23: () => <UI.Button copyValue="x">Copy code</UI.Button>,
  F24: () => <UI.CopyButton value="x" onCopied={() => say("copied")} />,
  F25: () => <><UI.Input prefix="https://" defaultValue="value" /><UI.Input prefix="$" /><UI.Input prefix="https://" inputClassName="pl-12" /></>,
  F26: () => <><UI.Textarea label="First" name="same" /><UI.Textarea label="Second" name="same" /><UI.Textarea label="Third" id="msg" name="message" /><UI.Textarea label="Fourth" /></>,
  F27: () => (
    <>
      <UI.SettingRow label="Email alerts" control={<UI.Switch />} />
      <UI.SettingRow label="Text alerts" control={<UI.Checkbox />} />
      <UI.SettingRow label="With id" htmlFor="own" control={<UI.Switch id="own" />} />
      <UI.SettingRow label="Danger" control={<UI.Button onClick={() => say("deleted")}>Delete</UI.Button>} />
      <span id="name">By id</span><UI.Switch aria-labelledby="name" />
    </>
  ),
  F28: () => <UI.SettingRow disabled label="Row" control={<UI.Switch onCheckedChange={() => say("toggled")} />} />,
  F29: () => (
    <UI.FormSection title="Profile" description="Public info" disabled actions={<UI.Button onClick={() => say("reset")}>Reset</UI.Button>}>
      <input />
    </UI.FormSection>
  ),
  F30: () => (
    <>
      <UI.Textarea label="Area" error helperText="Too short" />
      <UI.PinInput error />
      <UI.Checkbox appearance="switch" label="Switch" error="Needed" />
      <UI.Checkbox mode="group" options={options.slice(0, 1)} error="Pick one" />
    </>
  ),
  F31() {
    const [loading, setLoading] = useState(false);
    return (
      <Form>
        <UI.TagInput defaultValue={["a", "b"]} maxTags={3} />
        <UI.Button type="submit" loading={loading} onClick={() => { say("save"); setLoading(true); }}>Save</UI.Button>
      </Form>
    );
  },
  F31files: () => <UI.FileUpload multiple onFilesChange={files} />,
  F32: () => <><UI.CopyButton value="x" label="Copy link" /><UI.CopyButton value="x" /></>,
  F33: () => (
    <>
      {["light", "dark"].map((mode) => (
        <div key={mode} className={`${mode} bg-background`}>
          <UI.Button variant="link">link</UI.Button>
          <UI.Button variant="secondary">secondary</UI.Button>
          <UI.Button icon="x" variant="soft" aria-label="soft" />
          <UI.Chip label="soft" /><UI.Chip label="outline" variant="outline" />
          <UI.Chip label="ok" color="success" variant="outline" /><UI.Chip label="no" color="destructive" variant="outline" />
          <UI.Chip label="ok" color="success" /><UI.Chip label="no" color="destructive" />
          <UI.ToggleGroup options={options} value="a" />
          <UI.TagInput defaultValue={["tag"]} />
          <UI.Input success helperText="Good" /><UI.Input error="Bad" />
          <UI.Textarea success helperText="Good" /><UI.Textarea error helperText="Bad" />
        </div>
      ))}
    </>
  ),
  F34: () => (
    <>
      {["light", "dark"].map((mode) => (
        <div key={mode} className={`${mode} bg-background`} data-mode={mode}>
          <UI.Input inputClassName="edge" /><UI.Textarea className="edge" />
          <UI.NumberInput inputWrapperClassName="edge" /><UI.PinInput length={1} boxClassName="edge" /><UI.TagInput className="edge" />
          <UI.Checkbox aria-label="c" iconClassName="edge" />
          <UI.RadioGroup options={options.slice(0, 1)} indicatorClassName="edge" />
          <UI.Checkbox appearance="switch" aria-label="s" switchClassName="track" />
        </div>
      ))}
      <UI.Input error inputClassName="bad" /><UI.Textarea error className="bad" /><UI.NumberInput error="x" inputWrapperClassName="bad" />
      <UI.PinInput length={1} error boxClassName="bad" /><UI.TagInput error="x" className="bad" />
      <UI.Input success inputClassName="good" /><UI.Textarea success className="good" />
      <UI.Input inputClassName="focus" />
      <UI.Checkbox checked aria-label="on" iconClassName="on" />
      <UI.RadioGroup options={options.slice(0, 1)} selectedValue="a" indicatorClassName="on" />
    </>
  ),
  F35: () => <><UI.NumberInput min={1} /><UI.NumberInput min={5} /><UI.NumberInput min={0} /></>,
  F36: () => <UI.NumberInput />,
  F37: () => <UI.Slider defaultValue={50} style={{ maxWidth: 300 }} aria-label="s" />,
  F38: () => <UI.Slider defaultValue={50} formatValue={(v) => `${v}%`} aria-label="s" />,
  F39: () => <UI.RangeSlider onChangeEnd={(v) => say(v)} />,
  F40: () => <><UI.Textarea rows={12} /><UI.Textarea /><UI.Textarea rows={1} /></>,
  F41: () => (
    <>
      <UI.RadioGroup options={[{ ...options[0], description: "desc" }]} labelClassName="font-bold text-lg" descriptionClassName="text-lg" indicatorClassName="w-10" error="err" errorClassName="text-lg" />
      <UI.Switch label="text" textClassName="text-lg" labelClassName="justify-center" />
      <UI.Textarea label="area" labelClassName="text-lg" helperText="helper" helperClassName="text-lg" />
    </>
  ),
  F42: () => <UI.ColorPicker label="Color" defaultValue="#112233" />,
  F44: () => <UI.ColorPicker label="Color" ariaLabel="Brand color" />,
  F45: () => <UI.FileUpload multiple maxFiles={1} onFilesChange={files} onError={(m, f) => say(m, f.name)} />,
  F45same: () => <UI.FileUpload multiple onFilesChange={files} />,
  F46: () => <UI.Chip label="chip" onClick={() => say("chip")} onRemove={() => say("remove")} />,
  F47: () => <UI.TagInput maxTags={3} validate={(t) => t !== "bad"} onChange={(t) => say(t)} />,
  F48: () => <><UI.Input error /><UI.Input error helperText="Helper" /></>,
  F49: () => <><UI.Input aria-label="one" description="Hint" helperText="Help" /><UI.Input label="two" description="Second" /></>,
  F50: () => (
    <>
      <UI.Checkbox mode="group" options={options} renderItem={({ option, focused, toggle }) => <button onClick={toggle}>{option!.value} {String(focused)}</button>} />
      <UI.Checkbox renderItem={({ focused, checked, toggle }) => <button onClick={toggle}>single {String(focused)} {String(checked)}</button>} />
    </>
  ),
  F51: () => <UI.Button icon="x" loading aria-label="save" onClick={() => say("click")} />,
  F52: () => (
    <>
      <UI.ToggleGroup disabled options={options} /><UI.ToggleGroup options={[{ ...options[0], disabled: true }]} />
      <UI.ColorPicker disabled alpha swatches={["#ff0000"]} />
    </>
  ),
};
