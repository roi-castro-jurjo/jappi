import { useI18n } from '../i18n/useI18n'
import { ModalDialog } from '../ui/ModalDialog'
import './Tutorial.css'

interface TutorialWelcomeProps {
  onStart: () => void
  onSkip: () => void
}

export function TutorialWelcome({ onStart, onSkip }: TutorialWelcomeProps) {
  const { t } = useI18n()
  const { welcome } = t.tutorial

  return (
    <ModalDialog title={welcome.title} className="tutorial-welcome" onClose={onSkip}>
      <p>{welcome.intro}</p>
      <p>{welcome.question}</p>
      <div className="tutorial-actions">
        <button className="button" onClick={onSkip}>
          {welcome.skip}
        </button>
        <button className="button primary" onClick={onStart} autoFocus>
          {welcome.start}
        </button>
      </div>
    </ModalDialog>
  )
}
