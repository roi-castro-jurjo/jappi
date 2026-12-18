import { useI18n } from '../i18n/useI18n'
import { useDictionary } from './dictionaryContext'

const KANJI = /(\p{Script=Han})/u

export function KanjiText({ text }: { text: string }) {
  const { t } = useI18n()
  const open = useDictionary()
  return (
    <>
      {text.split(KANJI).map((part, index) =>
        index % 2 === 1 ? (
          <button
            key={index}
            className="dictionary-kanji"
            title={t.dictionary.lookUpKanji(part)}
            onClick={(event) => open({ kind: 'kanji', character: part }, event.currentTarget)}
          >
            {part}
          </button>
        ) : (
          part
        ),
      )}
    </>
  )
}
