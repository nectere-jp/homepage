'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { Container } from './layout/Container';
import { NAV_ITEMS, LEGAL_ITEMS, NOBILVA_LEGAL_ITEMS, NOBILVA_NAV_ITEMS } from '@/lib/navigation';
import { useBusiness } from '@/contexts/BusinessContext';
import { NOBILVA_INSTAGRAM_ENABLED, NOBILVA_INSTAGRAM_URL } from '@/lib/nobilva';

export function Footer() {
  const t = useTranslations('footer');
  const locale = useLocale();
  const pathname = usePathname();
  const { business } = useBusiness();

  const isNobilva = pathname?.includes('/services/nobilva') || business === 'nobilva';
  const navItems = isNobilva ? NOBILVA_NAV_ITEMS : NAV_ITEMS;
  // チーム専用ページと、そこから ?team=<slug> 付きで開いた Nobilva のページ（診断など）では、
  // 特商法表記をそのチームの価格・特典を載せた版に向ける。
  // useSearchParams はルートレイアウトのフッターだと Suspense が要るので、マウント後に location から読む。
  const [queryTeamSlug, setQueryTeamSlug] = useState<string | null>(null);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get('team');
    setQueryTeamSlug(value && /^[a-z0-9-]+$/.test(value) ? value : null);
  }, [pathname]);
  const teamSlug =
    pathname?.match(/\/services\/nobilva\/teams\/([^/?#]+)/)?.[1] ??
    (pathname?.includes('/services/nobilva') ? queryTeamSlug : null);
  const legalHref = (item: { key: string; href: string }) =>
    item.key === 'tokushoho' && teamSlug ? `/legal/nobilva/commercial-disclosure/${teamSlug}` : item.href;
  const headerT = useTranslations('header');

  return (
    <footer className="bg-white border-t border-gray-200">
      <Container className="py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 md:gap-12 mx-8 md:mx-16 lg:mx-24">
          {/* ロゴ（左側） */}
          <div className="flex-shrink-0">
            <Link href={`/${locale}${isNobilva ? '/services/nobilva' : ''}`} className="flex items-center">
              <div
                className={`relative h-10 md:h-12 shrink-0 ${
                  isNobilva ? "w-[135px] md:w-[180px]" : "w-[120px] md:w-[150px]"
                }`}
              >
                <Image
                  src={isNobilva ? "/images/logo_nobilva.png" : "/images/logo.png"}
                  alt={isNobilva ? "Nobilva" : "Nectere"}
                  fill
                  sizes="(min-width: 768px) 180px, 150px"
                  className="object-contain object-left"
                />
              </div>
            </Link>
          </div>

          {/* メニュー（右側） */}
          <div className="flex flex-col md:flex-row gap-8 md:gap-12">
            <div className="text-left">
              <h3 className="text-lg font-bold mb-4 text-blue">{t('sitemap')}</h3>
              <ul className="space-y-2">
                {navItems.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={('absolute' in item && item.absolute) ? item.href : `/${locale}${item.href}`}
                      className={`transition-colors ${
                        isNobilva ? 'text-text hover:text-nobilva-accent' : 'text-text hover:text-pink'
                      }`}
                    >
                      {isNobilva ? headerT(item.key as any) : t(item.key as any)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="text-left">
              <h3 className="text-lg font-bold mb-4 text-blue">{t('legal')}</h3>
              <ul className="space-y-2">
                {(isNobilva ? NOBILVA_LEGAL_ITEMS : LEGAL_ITEMS).map((item) => (
                  <li key={item.key}>
                    <Link
                      href={`/${locale}${legalHref(item)}`}
                      className={`transition-colors ${
                        isNobilva ? 'text-text hover:text-nobilva-accent' : 'text-text hover:text-pink'
                      }`}
                    >
                      {t(item.key as any)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {isNobilva && NOBILVA_INSTAGRAM_ENABLED && (
              <div className="text-left">
                <h3 className="text-lg font-bold mb-4 text-blue">{t('officialSns')}</h3>
                <ul className="space-y-2">
                  <li>
                    <a
                      href={NOBILVA_INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-text hover:text-nobilva-accent transition-colors"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="w-4 h-4"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                      </svg>
                      Instagram
                    </a>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-200 text-center text-gray-600 text-xs mx-8 md:mx-16 lg:mx-24">
          {isNobilva && (
            <div className="mb-4 flex flex-col items-center gap-2">
              <div className="text-text/70 text-sm mb-1">{t('operatedBy')}</div>
              <Link href={`/${locale}`} className="inline-block">
                <div className="relative h-8 w-[96px] shrink-0">
                  <Image
                    src="/images/logo.png"
                    alt="Nectere"
                    fill
                    sizes="96px"
                    className="object-contain object-left opacity-70 hover:opacity-100 transition-opacity"
                  />
                </div>
              </Link>
            </div>
          )}
          <div className="text-text/80 text-sm mb-2">{t('operator')}</div>
          {t('copyright')}
        </div>
      </Container>
    </footer>
  );
}
