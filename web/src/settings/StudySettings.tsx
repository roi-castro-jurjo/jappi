import { useI18n } from '../i18n/useI18n'

interface StudySettingsProps {
  smartFurigana: boolean
  onSmartFuriganaChange: (enabled: boolean) => void
}

export function StudySettings({ smartFurigana, onSmartFuriganaChange }: StudySettingsProps) {
  const { study } = useI18n().t.settings
  return (
    <section className="settings-section">
      <h3>{study.title}</h3>
      <div className="settings-field">
        <label className="settings-check switch">
          <input type="checkbox" checked={smartFurigana} onChange={(e) => onSmartFuriganaChange(e.target.checked)} />
          {study.smartFurigana}
        </label>
        <small className="muted">{study.smartFuriganaHint}</small>
      </div>
    </section>
  )
}
