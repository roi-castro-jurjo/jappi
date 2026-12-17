const JAPANESE = 'ja-JP'

function findJapaneseVoice(): SpeechSynthesisVoice | undefined {
  return speechSynthesis.getVoices().find((voice) => voice.lang.replace('_', '-').startsWith('ja'))
}

export function canSpeakJapanese(): boolean {
  return 'speechSynthesis' in window && findJapaneseVoice() !== undefined
}

let currentUtterance: SpeechSynthesisUtterance | null = null

export function speakJapanese(text: string) {
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel()
  currentUtterance = new SpeechSynthesisUtterance(text)
  currentUtterance.lang = JAPANESE
  currentUtterance.voice = findJapaneseVoice() ?? null
  speechSynthesis.resume()
  speechSynthesis.speak(currentUtterance)
}
