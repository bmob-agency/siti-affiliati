import { FaqList, GuideList, OperatorList, PlaceCard, Section } from '@/components/bits';
import { t } from '@/lib/lang';
import config, { route } from '@/lib/config';
import { places } from '@/lib/tours';

export function Guides() {
  return (
    <>
      <h1 className="mb-6 text-[2.1rem] font-extrabold tracking-tight md:text-5xl">{t('Guide', 'Guides')}</h1>
      <div className="space-y-9 md:space-y-14">
        <Section title={t('Prima di partire', 'Before you go')} href={route(config.routes.guides)} more={t('Tutte', 'All')}>
          <GuideList className="grid gap-3 md:grid-cols-2 md:gap-5" />
        </Section>
        {places.length > 0 && <Section title={t('I luoghi', 'The places')} href={config.routes.attractions && route(config.routes.attractions)} more={t('Vedi tutte', 'See all')}>
          <div className="swipe -mx-4 scroll-px-4 gap-3 px-4 md:-mx-8 md:scroll-px-8 md:gap-5 md:px-8">
            {places.map((p) => (
              <PlaceCard key={p.key} place={p} testId={`link-guide-place-${p.key}`} className="w-44 md:w-60" />
            ))}
          </div>
        </Section>}
        <div className="grid gap-9 md:grid-cols-2 md:gap-8">
          <Section title={t('Con chi andare', 'Who to sail with')} href={route(config.routes.operators)} more={t('Confronta', 'Compare')}>
            <OperatorList />
          </Section>
          <Section title={t('Domande frequenti', 'FAQs')}>
            <FaqList />
          </Section>
        </div>
      </div>
    </>
  );
}
