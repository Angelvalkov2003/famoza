// Public company facts shown in the UI (from famoza-bg.com, PLAN.md section 12).

export const site = {
  companyName: "Фамоза-7",
  legalName: "Фамоза-7 ЕООД",
  mainSiteUrl: "https://www.famoza-bg.com",
  store: {
    phone: "+359 887 622 028",
    phoneHref: "tel:+359887622028",
    email: "famoza7@abv.bg",
    hours: "Понеделник – Петък, 08:00 – 17:00",
    address: "гр. София, кв. „Суходол“, ул. „Околовръстен път“ №710",
    mapsUrl: "https://goo.gl/maps/YLQAxchVXhNM4PYB8",
  },
  otherPhones: [
    { label: "Изпълнение и ремонт на покриви", phone: "+359 888 629 533", href: "tel:+359888629533" },
    { label: "Ламаринени обшивки", phone: "+359 888 033 166", href: "tel:+359888033166" },
  ],
} as const;
