import { Banknote, Building2, CreditCard, FlaskConical, Smartphone } from "lucide-react";
import { type ReactNode, useState } from "react";
import { RadioChip } from "@/components/ui/RadioChip";
import { ALL_BANKS, POPULAR_BANKS } from "@/data/banks";
import {
  type DraftErrors,
  type DraftField,
  METHOD_LABEL,
  type PaymentDraft,
  UPI_APPS,
} from "@/features/checkout/payment";
import {
  CARD_BRAND_LABEL,
  detectBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  maskCard,
} from "@/lib/card";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/money";
import { COD_LIMIT } from "@/lib/pricing";
import { MOCK_FAILURES } from "@/services/payment/mockGateway";
import { type MethodType, SAVED_CARDS } from "@/store/checkout";
import { Field } from "./Field";

interface PaymentSectionProps {
  draft: PaymentDraft;
  update: (patch: Partial<PaymentDraft>) => void;
  errors: DraftErrors;
  codAllowed: boolean;
  payable: number;
  lastMethod: MethodType | null;
}

const ICONS: Record<MethodType, ReactNode> = {
  upi: <Smartphone className="size-5" aria-hidden="true" />,
  card: <CreditCard className="size-5" aria-hidden="true" />,
  netbanking: <Building2 className="size-5" aria-hidden="true" />,
  cod: <Banknote className="size-5" aria-hidden="true" />,
};

const METHODS: MethodType[] = ["upi", "card", "netbanking", "cod"];

export function PaymentSection({
  draft,
  update,
  errors,
  codAllowed,
  payable,
  lastMethod,
}: PaymentSectionProps) {
  // Errors show once a field has been left (blurred), not while someone is still typing it for the first time.
  const [touched, setTouched] = useState<Partial<Record<DraftField, boolean>>>({});
  const touch = (field: DraftField) => () => setTouched((t) => ({ ...t, [field]: true }));
  const errorFor = (field: DraftField) => (touched[field] ? errors[field] : undefined);

  const subtitle: Record<MethodType, string> = {
    upi: "Google Pay, PhonePe, Paytm or any UPI ID",
    card: "Visa, Mastercard and RuPay",
    netbanking: "All major Indian banks",
    cod: codAllowed
      ? "Pay in cash or UPI when it arrives"
      : `Only for orders under ${formatINR(COD_LIMIT)}. This one is ${formatINR(payable)}.`,
  };

  return (
    <section aria-labelledby="pay-heading" className="card bg-card p-4 sm:p-5">
      <h2 id="pay-heading" className="label-type text-3xl">
        <span className="num mr-2 text-base text-muted">03</span>Pay with
      </h2>
      <p className="mt-2 flex gap-2 rounded-xl border-2 border-dashed border-ink/40 bg-paper-2 p-3 text-sm">
        <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          Demo checkout: no real money moves and card details never leave this page. To see a failed
          payment, use the UPI ID <code className="num font-bold">{MOCK_FAILURES.upiId}</code>, a
          card ending in <span className="num font-bold">{MOCK_FAILURES.cardLast4}</span> or the
          Test Bank.
        </span>
      </p>

      <fieldset className="mt-4">
        <legend className="sr-only">Payment method</legend>
        <div className="divide-y-2 divide-ink/15 overflow-hidden rounded-2xl border-2 border-ink">
          {METHODS.map((method) => {
            const disabled = method === "cod" && !codAllowed;
            const selected = draft.type === method;
            return (
              <div key={method} className={cn(selected && "bg-lime/25")}>
                <label
                  className={cn(
                    "flex min-h-16 cursor-pointer items-center gap-3 px-4 py-3 has-[:focus-visible]:outline-3 has-[:focus-visible]:-outline-offset-4 has-[:focus-visible]:outline-ink",
                    disabled && "cursor-not-allowed opacity-60",
                  )}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={method}
                    checked={selected}
                    disabled={disabled}
                    onChange={() => update({ type: method })}
                    className="size-5 shrink-0 accent-ink"
                  />
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-card">
                    {ICONS[method]}
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2 font-bold">
                      {METHOD_LABEL[method]}
                      {lastMethod === method && !disabled && (
                        <span className="num rounded bg-ink px-1.5 py-0.5 text-[10px] tracking-wider text-paper uppercase">
                          Last used
                        </span>
                      )}
                    </span>
                    <span className="block text-sm text-ink-2">{subtitle[method]}</span>
                  </span>
                </label>
                {selected && (
                  <div className="px-4 pt-1 pb-5">
                    {method === "upi" && (
                      <UpiPanel
                        draft={draft}
                        update={update}
                        error={errorFor("vpa")}
                        onBlur={touch("vpa")}
                      />
                    )}
                    {method === "card" && (
                      <CardPanel draft={draft} update={update} errorFor={errorFor} touch={touch} />
                    )}
                    {method === "netbanking" && <NetBankingPanel draft={draft} update={update} />}
                    {method === "cod" && (
                      <p className="text-sm text-ink-2">
                        Keep {formatINR(payable)} ready, or pay by UPI at the door. Our rider
                        carries a QR code.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </fieldset>
    </section>
  );
}

function UpiPanel({
  draft,
  update,
  error,
  onBlur,
}: {
  draft: PaymentDraft;
  update: PaymentSectionProps["update"];
  error?: string;
  onBlur: () => void;
}) {
  return (
    <fieldset>
      <legend className="field-label">Pay using</legend>
      <div className="flex flex-wrap gap-2">
        {UPI_APPS.map((app) => (
          <RadioChip
            key={app.id}
            name="upi-choice"
            value={app.id}
            checked={draft.upiChoice === app.id}
            onChange={() => update({ upiChoice: app.id })}
          >
            {app.label}
          </RadioChip>
        ))}
        <RadioChip
          name="upi-choice"
          value="vpa"
          checked={draft.upiChoice === "vpa"}
          onChange={() => update({ upiChoice: "vpa" })}
        >
          UPI ID
        </RadioChip>
      </div>
      {draft.upiChoice !== null && draft.upiChoice !== "vpa" && (
        <p className="mt-3 text-sm text-ink-2">
          We'll send a payment request to your app. Approve it there.
        </p>
      )}
      {draft.upiChoice === "vpa" && (
        <Field
          className="mt-4"
          label="UPI ID"
          placeholder="yourname@okhdfc"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="email"
          value={draft.vpa}
          onChange={(e) => update({ vpa: e.target.value })}
          onBlur={onBlur}
          error={error}
          hint="It's shown in your UPI app's profile, like name@okicici"
        />
      )}
    </fieldset>
  );
}

function CardPanel({
  draft,
  update,
  errorFor,
  touch,
}: {
  draft: PaymentDraft;
  update: PaymentSectionProps["update"];
  errorFor: (field: DraftField) => string | undefined;
  touch: (field: DraftField) => () => void;
}) {
  const brand = detectBrand(draft.cardNumber);
  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="field-label">Saved cards</legend>
        <div className="space-y-2">
          {SAVED_CARDS.map((card) => (
            <div key={card.id}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 border-ink bg-card px-3 has-[:checked]:bg-lime/40 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink">
                <input
                  type="radio"
                  name="card-choice"
                  value={card.id}
                  checked={draft.cardChoice === card.id}
                  onChange={() => update({ cardChoice: card.id, savedCvv: "" })}
                  className="size-5 accent-ink"
                />
                <span className="num font-bold">{maskCard(card.last4)}</span>
                <span className="text-sm text-ink-2">
                  {CARD_BRAND_LABEL[card.brand]} · expires {card.expiry}
                </span>
              </label>
              {draft.cardChoice === card.id && (
                <Field
                  className="mt-3 max-w-40"
                  label="CVV"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={3}
                  value={draft.savedCvv}
                  onChange={(e) => update({ savedCvv: digitsOnly(e.target.value).slice(0, 3) })}
                  onBlur={touch("savedCvv")}
                  error={errorFor("savedCvv")}
                />
              )}
            </div>
          ))}
          <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 border-ink bg-card px-3 has-[:checked]:bg-lime/40 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink">
            <input
              type="radio"
              name="card-choice"
              value="new"
              checked={draft.cardChoice === "new"}
              onChange={() => update({ cardChoice: "new" })}
              className="size-5 accent-ink"
            />
            <span className="font-bold">Use a new card</span>
          </label>
        </div>
      </fieldset>

      {draft.cardChoice === "new" && (
        <div className="grid grid-cols-2 gap-4">
          <Field
            className="col-span-2"
            label="Card number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            value={draft.cardNumber}
            onChange={(e) => update({ cardNumber: formatCardNumber(e.target.value) })}
            onBlur={touch("cardNumber")}
            error={errorFor("cardNumber")}
            trailing={
              <span
                className={cn(
                  "num rounded-md border-2 px-1.5 py-0.5 text-xs font-bold uppercase transition-opacity",
                  brand ? "border-ink bg-lime" : "border-ink/30 text-muted",
                )}
              >
                {brand ? CARD_BRAND_LABEL[brand] : "Card"}
              </span>
            }
          />
          <Field
            label="Expiry"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/YY"
            maxLength={5}
            value={draft.expiry}
            onChange={(e) => update({ expiry: formatExpiry(e.target.value, draft.expiry) })}
            onBlur={touch("expiry")}
            error={errorFor("expiry")}
          />
          <Field
            label="CVV"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            maxLength={3}
            value={draft.cvv}
            onChange={(e) => update({ cvv: digitsOnly(e.target.value).slice(0, 3) })}
            onBlur={touch("cvv")}
            error={errorFor("cvv")}
          />
          <Field
            className="col-span-2"
            label="Name on card"
            autoComplete="cc-name"
            autoCapitalize="characters"
            value={draft.cardName}
            onChange={(e) => update({ cardName: e.target.value })}
            onBlur={touch("cardName")}
            error={errorFor("cardName")}
          />
          <p className="col-span-2 text-xs text-muted">
            In a real store this form would be the payment company's secure field, so the shop never
            sees your card number. Here nothing is saved or sent.
          </p>
        </div>
      )}
    </div>
  );
}

function NetBankingPanel({
  draft,
  update,
}: {
  draft: PaymentDraft;
  update: PaymentSectionProps["update"];
}) {
  const isPopular = POPULAR_BANKS.some((b) => b.code === draft.bankCode);
  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="field-label">Popular banks</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {POPULAR_BANKS.map((bank) => (
            <RadioChip
              key={bank.code}
              name="bank"
              value={bank.code}
              checked={draft.bankCode === bank.code}
              onChange={() => update({ bankCode: bank.code })}
              className="w-full justify-center"
            >
              <span aria-hidden="true">{bank.short}</span>
              <span className="sr-only">{bank.name}</span>
            </RadioChip>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="all-banks" className="field-label">
          All banks
        </label>
        <select
          id="all-banks"
          className="field"
          value={isPopular ? "" : (draft.bankCode ?? "")}
          onChange={(e) => update({ bankCode: e.target.value || null })}
        >
          <option value="">{isPopular ? "Or choose another bank" : "Choose your bank"}</option>
          {ALL_BANKS.map((bank) => (
            <option key={bank.code} value={bank.code}>
              {bank.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
