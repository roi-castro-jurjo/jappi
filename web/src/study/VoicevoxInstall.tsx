import { runsOnWindows } from '../platform'

const WINGET_COMMAND = 'winget install HiroshibaKazuyuki.VOICEVOX.CPU'
const DOWNLOAD_URL = 'https://voicevox.hiroshiba.jp/'

export function VoicevoxInstall() {
  if (runsOnWindows()) return <code>{WINGET_COMMAND}</code>
  return (
    <a href={DOWNLOAD_URL} target="_blank" rel="noreferrer">
      voicevox.hiroshiba.jp
    </a>
  )
}
