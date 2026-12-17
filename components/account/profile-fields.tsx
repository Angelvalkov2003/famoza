import { TextField } from "./fields";

type Values = Partial<
  Record<
    "first_name" | "last_name" | "phone" | "address" | "company_name" | "eik" | "vat_number" | "mol" | "company_address",
    string | null
  >
>;

/** Personal and (for companies) company fields, shared by registration and the profile page. */
export function ProfileFields({ type, values = {} }: { type: "individual" | "company"; values?: Values }) {
  return (
    <>
      {type === "company" && (
        <fieldset className="space-y-4">
          <legend className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted">Фирма</legend>
          <TextField label="Име на фирмата" name="company_name" required autoComplete="organization" defaultValue={values.company_name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="ЕИК" name="eik" required inputMode="numeric" hint="9 или 13 цифри" defaultValue={values.eik} />
            <TextField label="ДДС номер" name="vat_number" optional hint="напр. BG123456789" defaultValue={values.vat_number} />
          </div>
          <TextField label="МОЛ" name="mol" required defaultValue={values.mol} />
          <TextField label="Адрес по регистрация" name="company_address" required defaultValue={values.company_address} />
        </fieldset>
      )}
      <fieldset className="space-y-4">
        <legend className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted">
          {type === "company" ? "Лице за контакт" : "Лични данни"}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Име" name="first_name" required autoComplete="given-name" defaultValue={values.first_name} />
          <TextField label="Фамилия" name="last_name" required autoComplete="family-name" defaultValue={values.last_name} />
        </div>
        <TextField label="Телефон" name="phone" type="tel" required autoComplete="tel" inputMode="tel" defaultValue={values.phone} />
        <TextField
          label={type === "company" ? "Адрес за доставка" : "Адрес"}
          name="address"
          optional
          autoComplete="street-address"
          hint="Попълва се сам в количката при доставка."
          defaultValue={values.address}
        />
      </fieldset>
    </>
  );
}
