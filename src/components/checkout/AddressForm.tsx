import { type FormEvent, useState } from "react";
import { z } from "zod";
import { RadioChip } from "@/components/ui/RadioChip";
import { INDIAN_STATES } from "@/data/states";
import { type AddressInput, type AddressValues, addressSchema } from "@/lib/validation";
import { Field } from "./Field";

type FieldName = keyof AddressInput;
const LABELS = ["Home", "Work", "Gym", "Other"] as const;

const blank: Required<AddressInput> = {
  name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  label: "Home",
};

/** Mocked "add a new address" form. Validated with the same zod schema the store uses. */
export function AddressForm({
  onSave,
  onCancel,
}: {
  onSave: (address: AddressValues) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState(blank);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});

  const set = (name: FieldName) => (value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = addressSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors = z.flattenError(result.error).fieldErrors;
      const next: Partial<Record<FieldName, string>> = {};
      for (const [key, messages] of Object.entries(fieldErrors)) {
        if (messages?.[0]) next[key as FieldName] = messages[0];
      }
      setErrors(next);
      // Move focus to the first field that needs fixing.
      const first = Object.keys(blank).find((key) => next[key as FieldName]);
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onSave(result.data);
  };

  const input = (name: FieldName) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(name)(e.target.value),
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" autoComplete="name" className="sm:col-span-2" {...input("name")} />
      <Field
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={14}
        hint="For delivery updates only"
        {...input("phone")}
      />
      <Field
        label="Pincode"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={6}
        {...input("pincode")}
      />
      <Field
        label="House no., building, street"
        autoComplete="address-line1"
        className="sm:col-span-2"
        {...input("line1")}
      />
      <Field
        label="Area, landmark (optional)"
        autoComplete="address-line2"
        className="sm:col-span-2"
        {...input("line2")}
      />
      <Field label="City" autoComplete="address-level2" {...input("city")} />
      <div>
        <label htmlFor="address-state" className="field-label">
          State
        </label>
        <select
          id="address-state"
          name="state"
          className="field"
          value={values.state}
          autoComplete="address-level1"
          aria-invalid={errors.state ? true : undefined}
          aria-describedby={errors.state ? "address-state-error" : undefined}
          onChange={(e) => set("state")(e.target.value)}
        >
          <option value="">Choose a state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {errors.state && (
          <p id="address-state-error" className="field-error">
            {errors.state}
          </p>
        )}
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="field-label">Save as</legend>
        <div className="flex flex-wrap gap-2">
          {LABELS.map((label) => (
            <RadioChip
              key={label}
              name="label"
              value={label}
              checked={values.label === label}
              onChange={() => set("label")(label)}
            >
              {label}
            </RadioChip>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" className="btn-primary">
          Save and deliver here
        </button>
        <button type="button" onClick={onCancel} className="btn-ghost">
          Back to saved addresses
        </button>
      </div>
    </form>
  );
}
