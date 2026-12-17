import { analysis } from './analysis'
import { app } from './app'
import { appearance } from './appearance'
import { errors } from './errors'
import { history } from './history'
import { kanji } from './kanji'
import { library } from './library'
import { settings } from './settings'
import { study } from './study'

export const es = { app, analysis, appearance, errors, history, kanji, library, settings, study }

export type Messages = typeof es

export type ErrorCode = keyof Messages['errors']
