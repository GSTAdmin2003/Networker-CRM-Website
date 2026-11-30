import { EditableText } from '@/components/cms/EditableText'
import { Lang } from '@/lib/i18n'
import { priceAmount } from '@/lib/content/pricing'
import { localeHref } from '@/lib/routes'

interface Props { t: (key: string) => string; lang: Lang }

const CHECK = (
  <span className="check-icon">
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
  </span>
)
const X = (
  <span className="x-icon">
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
  </span>
)

export function Compare({ t, lang }: Props) {
  return (
    <section className="compare section" id="compare">
      <div className="wrap">
        <div className="compare-head">
          <div>
            <div className="section-eyebrow">
              <span className="section-eyebrow-num">03</span>
              <EditableText cmsKey={`cmp_eyebrow_${lang}`} html={t('cmp_eyebrow')} />
            </div>
            <h2 className="section-title">
              <EditableText cmsKey={`cmp_title_${lang}`} html={t('cmp_title')} />
            </h2>
          </div>
          <div className="compare-tag">
            <span>{priceAmount()}</span>&nbsp;<EditableText cmsKey={`cmp_tag_${lang}`} html={t('cmp_tag')} />
          </div>
        </div>
        <div className="compare-table-wrap" tabIndex={0} role="region" aria-label={t('cmp_title')}>
          {/* TODO(CTO): every competitor cell (price and feature) needs a source URL and a checked date, or the row is removed. Not reused in the FAQ, CRM page, llms.txt or JSON-LD. */}
          <table className="compare-table">
            <caption className="compare-caption">{t('cmp_caption')}</caption>
            <thead>
              <tr>
                <th scope="col" dangerouslySetInnerHTML={{ __html: t('cmp_h_product') }} />
                <th scope="col" dangerouslySetInnerHTML={{ __html: t('cmp_h_price') }} />
                <th scope="col" dangerouslySetInnerHTML={{ __html: t('cmp_h_tel') }} />
                <th scope="col" dangerouslySetInnerHTML={{ __html: t('cmp_h_stt') }} />
                <th scope="col" dangerouslySetInnerHTML={{ __html: t('cmp_h_wa') }} />
              </tr>
            </thead>
            <tbody>
              <tr className="compare-row-us">
                <th scope="row" className="compare-prod">Networker</th>
                <td className="compare-price" dangerouslySetInnerHTML={{ __html: t('cmp_us_price') }} />
                <td><span className="compare-cell-y">{CHECK} <span dangerouslySetInnerHTML={{ __html: t('cmp_us_tel') }} /></span></td>
                <td><span className="compare-cell-y">{CHECK} <span dangerouslySetInnerHTML={{ __html: t('cmp_us_stt') }} /></span></td>
                <td><span className="compare-cell-y">{CHECK} <span dangerouslySetInnerHTML={{ __html: t('cmp_us_wa') }} /></span></td>
              </tr>
              {/* TODO(CTO): Salesforce — source URL + checked date for the price and each feature cell */}
              <tr>
                <th scope="row" className="compare-prod">Salesforce</th>
                <td className="compare-price">$150+</td>
                <td><span className="compare-cell-addon" dangerouslySetInnerHTML={{ __html: t('cmp_addon') }} /></td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_no') }} /></span></td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_no6') }} /></span></td>
              </tr>
              {/* TODO(CTO): Bitrix24 — source URL + checked date for the price and each feature cell */}
              <tr>
                <th scope="row" className="compare-prod">Bitrix24</th>
                <td className="compare-price" dangerouslySetInnerHTML={{ __html: t('cmp_bitrix_price') }} />
                <td><span className="compare-cell-addon" dangerouslySetInnerHTML={{ __html: t('cmp_addon2') }} /></td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_no2') }} /></span></td>
                <td><span className="compare-cell-addon" dangerouslySetInnerHTML={{ __html: t('cmp_third') }} /></td>
              </tr>
              {/* TODO(CTO): Zoho CRM — source URL + checked date for the price and each feature cell */}
              <tr>
                <th scope="row" className="compare-prod">Zoho CRM</th>
                <td className="compare-price">$20+</td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_no3') }} /></span></td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_no4') }} /></span></td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_ext') }} /></span></td>
              </tr>
              {/* TODO(CTO): HubSpot — source URL + checked date for the price and each feature cell */}
              <tr>
                <th scope="row" className="compare-prod">HubSpot</th>
                <td className="compare-price">$0 – $45+</td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_no5') }} /></span></td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_no6') }} /></span></td>
                <td><span className="compare-cell-n">{X} <span dangerouslySetInnerHTML={{ __html: t('cmp_lim') }} /></span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="compare-crm-link">
          <a href={localeHref({ to: 'crm' }, lang)}>{t('cmp_crm_link')}</a>
        </p>
      </div>
    </section>
  )
}
