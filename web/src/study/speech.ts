const JAPANESE = 'ja-JP'

function findJapaneseVoice(): SpeechSynthesisVoice | undefined {
  return speechSynthesis.getVoices().find((voice) => voice.lang.replace('_', '-').startsWith('ja'))
}

export function canSpeakJapanese(): boolean {
  return 'speechSynthesis' in window && findJapaneseVoice() !== undefined
}

export function speakJapanese(text: string) {
  speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = JAPANESE
  utterance.voice = findJapaneseVoice() ?? null
  speechSynthesis.speak(utterance)
}
