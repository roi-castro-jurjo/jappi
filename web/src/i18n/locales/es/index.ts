import { analysis } from './analysis'
import { app } from './app'
import { appearance } from './appearance'
import { dictionary } from './dictionary'
import { errors } from './errors'
import { history } from './history'
import { kanji } from './kanji'
import { library } from './library'
import { settings } from './settings'
import { study } from './study'
import { tutorial } from './tutorial'

export const es = { app, analysis, appearance, dictionary, errors, history, kanji, library, settings, study, tutorial }

export type Messages = typeof es

export type ErrorCode = keyof Messages['errors']
