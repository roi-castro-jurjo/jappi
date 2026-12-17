import { startServer } from './server.ts'

const DEFAULT_PORT = 8787

await startServer({ port: Number(process.env.PORT ?? DEFAULT_PORT), webDir: process.env.JAPPI_WEB_DIR })
