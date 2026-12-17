import { analysis } from './analysis'
import { app } from './app'
import { appearance } from './appearance'
import { history } from './history'
import { kanji } from './kanji'
import { library } from './library'
import { server } from './server'
import { settings } from './settings'
import { study } from './study'

export const es = { app, analysis, appearance, history, kanji, library, server, settings, study }

export type Messages = typeof es
