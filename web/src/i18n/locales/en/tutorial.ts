import type { Messages } from '../es'

export const tutorial: Messages['tutorial'] = {
  welcome: {
    title: 'Welcome to Jappi!',
    intro:
      'Jappi helps you learn to read Japanese while you play Nintendo DS games in Japanese. Press a key and Claude explains the text on screen: readings, translation, words, grammar and kanji.',
    question: 'Want a quick tour of the interface? It takes a minute and you can leave whenever you like.',
    start: 'Start tutorial',
    skip: 'Skip',
  },
  progress: (step, total) => `Step ${step} of ${total}`,
  exit: 'Exit tutorial',
  previous: 'Back',
  next: 'Next',
  finish: 'Finish',
  replay: 'Watch the tutorial',
  steps: {
    library: {
      title: 'Library',
      body: 'Pick what to play here. Copy your ROMs (.nds, .zip or .7z) into the project’s roms folder; from the library you can open that folder and search your games.',
    },
    settings: {
      title: 'Settings',
      body: 'Before analyzing, add your Anthropic API key here. You can also change the language, the Claude model and the voice, and connect your WaniKani account.',
    },
    analyze: {
      title: 'Analyze',
      body: 'When text shows up in the game, press this button or the T key. The game pauses while Claude reads the screen; press T again to keep playing.',
    },
    analysis: {
      title: 'Analysis',
      body: 'The result appears here: each line with furigana and translation, its words, the grammar and the kanji. From each word you can hear its pronunciation and add it to your reviews.',
    },
    review: {
      title: 'Review',
      body: 'The words and kanji you add become cards. Review them here and rate each one (Again, Hard, Good or Easy) to decide when it comes back.',
    },
    history: {
      title: 'History',
      body: 'Every analyzed screen is saved here with its capture. You can search your history and reopen any analysis without paying again.',
    },
    stats: {
      title: 'Stats',
      body: 'See how many kanji you have seen and learned, your progress through the JLPT and jōyō kanji, and sync your progress with WaniKani.',
    },
    saveStates: {
      title: 'Save states',
      body: 'Save the game at any moment in one of each game’s 5 slots and come back to that exact point whenever you want.',
    },
    appearance: {
      title: 'Customize',
      body: 'Switch between light and dark mode, pick another color palette or create your own.',
    },
    controls: {
      title: 'Controls',
      body: 'Here are the keyboard, mouse and gamepad controls. If you want to take this tutorial again, you will find it here too.',
    },
  },
}
