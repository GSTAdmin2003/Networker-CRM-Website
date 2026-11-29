import { EditableText } from '@/components/cms/EditableText'
import { Lang } from '@/lib/i18n'
import { PRICING } from '@/lib/content/pricing'

interface Props { t: (key: string) => string; lang: Lang }

const TICK = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>

export function Pricing({ t, lang }: Props) {
  return (
    <section className="pricing section" id="pricing">
      <div className="wrap-narrow">
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div className="section-eyebrow" style={{ justifyContent: 'center' }}>
            <span className="section-eyebrow-num">04</span>
            <EditableText cmsKey={`pr_eyebrow_${lang}`} html={t('pr_eyebrow')} />
          </div>
          <h2 className="section-title" style={{ marginLeft: 'auto', marginRight: 'auto', textAlign: 'center', maxWidth: '24ch' }}>
            <EditableText cmsKey={`pr_title_${lang}`} html={t('pr_title')} />
          </h2>
        </div>
        <div className="pricing-card">
          <div>
            <div className="pricing-tag">
              <EditableText cmsKey={`pr_tag_${lang}`} html={t('pr_tag')} />
            </div>
            <div className="pricing-amount">
              <span className="pricing-amount-cur">{PRICING.symbol}</span>
              <span className="pricing-amount-num">{PRICING.amount}</span>
              <span className="pricing-amount-unit">
                <EditableText cmsKey={`pr_unit_${lang}`} html={t('pr_unit')} />
              </span>
            </div>
            <div className="pricing-headline">
              <EditableText cmsKey={`pr_headline_${lang}`} html={t('pr_headline')} />
            </div>
            <div className="pricing-sub">
              <EditableText cmsKey={`pr_sub_${lang}`} html={t('pr_sub')} />
            </div>
          </div>
          <div className="pricing-incl">
            {PRICING.included[lang].map((item) => (
              <div key={item} className="pricing-incl-item">
                {TICK}
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="pricing-foot">
          <strong>{t('pr_addons_label')}</strong> {PRICING.addOns[lang].join(' · ')}
        </div>
      </div>
    </section>
  )
}
