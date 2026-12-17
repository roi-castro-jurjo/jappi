import type { CSSProperties } from 'react'
import { useI18n } from '../i18n/useI18n'
import { ModalDialog } from '../ui/ModalDialog'
import { colorsOf, CUSTOM_PALETTE_ID, PATTERNS } from './appearance'
import { FRAME_STYLES, frameVariables } from './frames'
import { COLOR_ROLES, paletteById, PALETTES, type ColorRole, type PaletteColors } from './palettes'
import type { AppearanceControls } from './useAppearance'
import './AppearanceDialog.css'

function previewStyle(colors: PaletteColors): CSSProperties {
  return Object.fromEntries(COLOR_ROLES.map((key) => [`--p-${key}`, colors[key]])) as CSSProperties
}

function PalettePreview({ name, colors, selected, onSelect }: {
  name: string
  colors: PaletteColors
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button className={selected ? 'palette-card selected' : 'palette-card'} onClick={onSelect}>
      <span className="palette-preview" style={previewStyle(colors)}>
        <span className="palette-preview-console" />
        <span className="palette-preview-box">
          <span className="palette-preview-accent" />
          <span className="palette-preview-line" />
          <span className="palette-preview-line short" />
        </span>
      </span>
      <span className="palette-name">{name}</span>
    </button>
  )
}

export function AppearanceDialog({ controls, onClose }: { controls: AppearanceControls; onClose: () => void }) {
  const { t } = useI18n()
  const { appearance, update } = controls
  const { mode, paletteId, pattern, frame } = appearance
  const current = colorsOf(appearance)

  function changeColor(role: ColorRole, value: string) {
    const base =
      paletteId === CUSTOM_PALETTE_ID ? appearance.custom : structuredClone(paletteById(paletteId).colors)
    update({ paletteId: CUSTOM_PALETTE_ID, custom: { ...base, [mode]: { ...base[mode], [role]: value } } })
  }

  return (
    <ModalDialog title={t.appearance.title} className="appearance-dialog" onClose={onClose}>
      <section className="appearance-section">
        <h3>{t.appearance.mode}</h3>
        <div className="segmented">
          <button className={mode === 'light' ? 'active' : undefined} onClick={() => update({ mode: 'light' })}>
            {t.appearance.light}
          </button>
          <button className={mode === 'dark' ? 'active' : undefined} onClick={() => update({ mode: 'dark' })}>
            {t.appearance.dark}
          </button>
        </div>
      </section>

      <section className="appearance-section">
        <h3>{t.appearance.palette}</h3>
        <div className="palette-grid">
          {PALETTES.map((palette) => (
            <PalettePreview
              key={palette.id}
              name={t.appearance.palettes[palette.id]}
              colors={palette.colors[mode]}
              selected={palette.id === paletteId}
              onSelect={() => update({ paletteId: palette.id })}
            />
          ))}
          <PalettePreview
            name={t.appearance.palettes.custom}
            colors={appearance.custom[mode]}
            selected={paletteId === CUSTOM_PALETTE_ID}
            onSelect={() => update({ paletteId: CUSTOM_PALETTE_ID })}
          />
        </div>
      </section>

      <section className="appearance-section">
        <h3>{t.appearance.frame}</h3>
        <div className="frame-grid">
          {FRAME_STYLES.map((style) => (
            <button
              key={style}
              className={style === frame ? 'frame-card selected' : 'frame-card'}
              aria-pressed={style === frame}
              onClick={() => update({ frame: style })}
            >
              <span className="frame-preview" style={frameVariables(style, current) as CSSProperties}>
                <span lang="ja">あ</span>
              </span>
              <span className="palette-name">{t.appearance.frames[style]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="appearance-section">
        <h3>{t.appearance.background}</h3>
        <div className="segmented">
          {PATTERNS.map((id) => (
            <button key={id} className={pattern === id ? 'active' : undefined} onClick={() => update({ pattern: id })}>
              {t.appearance.patterns[id]}
            </button>
          ))}
        </div>
      </section>

      <section className="appearance-section">
        <h3>{t.appearance.colors}</h3>
        <p className="muted">{t.appearance.colorsHint}</p>
        <div className="color-grid">
          {COLOR_ROLES.map((key) => (
            <label key={key} className="color-field">
              <input type="color" value={current[key]} onChange={(e) => changeColor(key, e.target.value)} />
              <span>{t.appearance.colorRoles[key]}</span>
            </label>
          ))}
        </div>
      </section>
    </ModalDialog>
  )
}
