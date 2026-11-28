import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getContact } from "@/lib/contact";
import { openingHours } from "@/constants/contact";
import PanelCard from "@/components/reusable/panel-card";

const linkClassName =
  "self-start text-[17px] leading-relaxed underline-offset-4 hover:text-primary hover:underline";

// lucide-react dropped brand icons, so WhatsApp is inlined (Simple Icons path).
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function DetailItem({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-4">
      <span className="mt-1 text-primary [&_svg]:size-5.5" aria-hidden="true">
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[15px] text-foreground-2/80">{label}</span>
        {children}
      </div>
    </li>
  );
}

export default async function ContactDetails() {
  const locale = (await getLocale()) as Locale;
  const [t, contact] = await Promise.all([
    getTranslations(),
    getContact(locale),
  ]);

  return (
    <PanelCard className="flex flex-col gap-6">
      <h2 className="text-[26px] font-bold">
        {t("Pages.Contact.details.title")}
      </h2>

      <ul className="flex flex-col gap-6">
        <DetailItem icon={<Phone />} label={t("Pages.Contact.details.phone")}>
          <a href={contact.links.phone} dir="ltr" className={linkClassName}>
            {contact.phone}
          </a>
        </DetailItem>

        {contact.links.whatsapp && (
          <DetailItem
            icon={<WhatsAppIcon />}
            label={t("Pages.Contact.details.whatsapp")}
          >
            <a
              href={contact.links.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClassName}
            >
              {t("Pages.Contact.details.whatsappCta")}
              <span className="sr-only">
                {t("Pages.Contact.opensInNewTab")}
              </span>
            </a>
          </DetailItem>
        )}

        <DetailItem icon={<Mail />} label={t("Pages.Contact.details.email")}>
          <a
            href={contact.links.email}
            dir="ltr"
            className={`${linkClassName} break-all`}
          >
            {contact.email}
          </a>
        </DetailItem>

        <DetailItem
          icon={<MapPin />}
          label={t("Pages.Contact.details.address")}
        >
          <address className="text-pretty text-[17px] not-italic leading-relaxed">
            {contact.address ?? t("Pages.Contact.details.addressValue")}
          </address>
        </DetailItem>

        <DetailItem icon={<Clock />} label={t("Pages.Contact.details.hours")}>
          {contact.hours ? (
            <p className="text-[17px]">{contact.hours}</p>
          ) : (
            <dl className="flex flex-col gap-1">
              {openingHours.map((key) => (
                <div
                  key={key}
                  className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 text-[17px]"
                >
                  <dt>{t(`Pages.Contact.details.openingHours.${key}.day`)}</dt>
                  <dd className="text-foreground-2">
                    {t(`Pages.Contact.details.openingHours.${key}.time`)}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </DetailItem>
      </ul>
    </PanelCard>
  );
}
