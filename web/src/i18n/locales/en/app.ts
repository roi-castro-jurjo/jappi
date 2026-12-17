import type { Messages } from '../es'

export const app: Messages['app'] = {
  noGameRunning: 'No game running',
  framesPerSecond: 'Frames per second',
  switchToLight: 'Switch to light mode',
  switchToDark: 'Switch to dark mode',
  starting: 'Starting…',
  paused: 'Paused',
  status: {
    playing: (rom) => `Playing: ${rom}`,
    loadedState: (name) => `Loaded: ${name}`,
    romMissing: (rom) => `${rom} is no longer in the ROMs folder`,
    romNotFound: (rom) => `${rom} was not found in the ROMs folder`,
    emptySlot: (slot, rom) => `Slot ${slot} of ${rom} is empty`,
    emulatorFailed: (reason) => `The emulator could not start: ${reason}`,
  },
  menu: {
    gameMenu: 'Game menu',
    analyze: 'Analyze',
    pause: 'Pause',
    resume: 'Resume',
    saveStates: 'States',
    moreOptions: 'More options',
    library: 'Library',
    stats: 'Statistics',
    controls: 'Controls',
    appearance: 'Customize',
    settings: 'Settings',
  },
  tabs: {
    analysis: 'Analysis',
    review: 'Review',
    history: (count) => `History (${count})`,
  },
  restart: {
    romTitle: 'Switch game?',
    coreTitle: 'Switch core?',
    romConfirm: 'Switch game',
    coreConfirm: 'Switch and restart',
    romBody: (current, next) => `You are about to leave ${current} to open ${next}.`,
    coreBody: (core) => `The emulator will restart with ${core}.`,
    unsavedWarning:
      'Any progress since your last save will be lost. In-game saves are kept; if you want to come back to this exact moment, cancel and create a state first.',
  },
  controls: {
    title: 'Controls',
    analyzeKey: 'Analyzes the screen; press it again to keep playing',
    mouse: 'Mouse',
    mouseDetail: 'Acts as the stylus over the bottom screen',
    gamepad: 'Gamepad and keyboard',
    gamepadDetail: 'Set them up from the gamepad icon in the emulator bar',
  },
  emulator: {
    loaderMissing: 'EmulatorJS could not be loaded. Did sync-emulatorjs run?',
    captureWhilePaused: 'The capture must be taken while the game is running',
    captureTimeout: 'The emulator did not return the capture',
  },
  dialog: {
    close: 'Close',
    cancel: 'Cancel',
  },
}
