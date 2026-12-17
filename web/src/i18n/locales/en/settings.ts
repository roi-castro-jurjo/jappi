import type { Messages } from '../es'

export const settings: Messages['settings'] = {
  title: 'Settings',
  loadError: 'Could not connect to the Jappi server. Is `npm run dev` running?',
  save: 'Save',
  language: {
    title: 'Language',
    label: 'Interface language',
    hint: 'Claude also explains screens in this language. Earlier analyses stay in the language they were made in.',
  },
  claude: {
    title: 'Analysis with Claude',
    apiKey: 'Anthropic API key',
    testing: 'Testing…',
    apiKeyWorks: (model) => `The API key works and has access to ${model}`,
    test: 'Test',
    savedKey: (key) => `Saved: ${key}. `,
    noSavedKey: 'None saved yet. ',
    apiKeyHintBefore: 'Create one at console.anthropic.com › API Keys. It is stored in ',
    apiKeyHintAfter: ', only on this computer.',
    model: 'Model',
    modelDescriptions: {
      'claude-haiku-5-5': 'Fast and very cheap. Recommended to start with.',
      'claude-sonnet-5-5': 'More accurate with small or ambiguous kanji.',
      'claude-opus-5-5': 'The most capable and the most expensive.',
    },
    costPerScreen: (cost) => `≈ $${cost} per screen`,
    effort: 'Reasoning effort',
    efforts: {
      low: 'Low · faster and cheaper',
      medium: 'Medium',
      high: 'High · more careful and slower',
    },
  },
  voice: {
    title: 'Voice',
    speaker: 'VOICEVOX voice',
    test: '🔊 Test',
    missingBefore: 'VOICEVOX is not installed. Install it with ',
    missingDownloadBefore: 'VOICEVOX is not installed. Download it from ',
    missingAfter: ' to hear the pronunciation.',
  },
  wanikani: {
    token: 'Personal API token',
    optional: 'Optional',
    hint: 'WaniKani › Settings › API Tokens (read-only is enough). It is stored in this browser and only sent to WaniKani. Sync from the Statistics tab.',
    saved: 'Token saved.',
  },
  emulator: {
    title: 'Emulator',
    core: 'Nintendo DS core',
    coreHint: 'Changing it while a game is open reloads the page.',
  },
  danger: {
    title: '⚠ Danger zone! ⚠',
    introBefore: 'Resets your progress ',
    introEmphasis: 'only in this browser',
    introAfter:
      '. Your WaniKani account is left untouched: nothing is sent, and you can sync it again from Statistics whenever you like.',
    whatToDelete: 'What to delete',
    options: {
      kanji: {
        label: 'Kanji progress',
        detail: 'Kanji seen, marked as known, and levels imported from WaniKani.',
      },
      deck: {
        label: 'Review deck',
        detail: 'Every saved card and its review schedule.',
      },
      history: {
        label: 'Analysis history',
        detail: 'Analyzed screenshots and their results.',
      },
    },
    kept: 'Your ROMs, save states, settings and WaniKani token are not deleted.',
    resetting: 'Resetting…',
    reset: 'Reset progress!',
    done: 'Progress reset.',
    confirmTitle: 'Are you sure you want to reset your progress?',
    confirmLabel: 'Yes, delete it all',
    confirmIntro: 'This will be deleted from this browser forever:',
    cannotUndo: 'This cannot be undone.',
    wanikaniUntouched: ' WaniKani is left untouched.',
  },
}
