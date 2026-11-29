import { EditableText } from '@/components/cms/EditableText'
import { Lang } from '@/lib/i18n'

interface Props { t: (key: string) => string; lang: Lang }

export function Problem({ t, lang }: Props) {
  return (
    <section className="problem section">
      <div className="wrap problem-inner">
        <div>
          <div className="section-eyebrow">
            <span className="section-eyebrow-num">01</span>
            <EditableText cmsKey={`problem_eyebrow_${lang}`} html={t('problem_eyebrow')} />
          </div>
          {/* Decorative clock instead of an unsourced percentage. TODO(CTO): reinstate a figure only with a source URL + year. */}
          <div className="problem-stat" aria-hidden="true">
            <svg width="0.8em" height="0.8em" viewBox="0 0 24 24" fill="none" stroke="var(--teal-400)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <div className="problem-stat-caption">
            <EditableText cmsKey={`problem_caption_${lang}`} html={t('problem_caption')} />
          </div>
        </div>
        <div className="problem-text">
          <h2>
            <EditableText cmsKey={`problem_h2_${lang}`} html={t('problem_h2')} />
          </h2>
          <p>
            <EditableText cmsKey={`problem_p1_${lang}`} html={t('problem_p1')} />
          </p>
          <p>
            <EditableText cmsKey={`problem_p2_${lang}`} html={t('problem_p2')} />
          </p>
          <ul className="problem-list">
            {(['problem_li_1','problem_li_2','problem_li_3','problem_li_4'] as const).map((k) => (
              <li key={k}>
                <EditableText cmsKey={`${k}_${lang}`} html={t(k)} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
