import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { analyzeScreen, type AnalysisResult } from '../src/analysis/analyze.ts'
import { getConfig } from '../src/config.ts'
import { CAPTURES_DIR } from '../src/captures.ts'

const DEFAULT_MODELS = ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5']

async function listCaptures(): Promise<string[]> {
  const files = await readdir(CAPTURES_DIR).catch(() => [])
  return files.filter((file) => file.endsWith('.png')).sort()
}

function formatResult(result: AnalysisResult): string {
  const lines = result.analysis.lines.map((line) => `- \`${line.text}\` → ${line.translation}`).join('\n')
  const cost = result.costUsd?.toFixed(4) ?? '?'
  return `${lines || '- (no text)'}\n\n_${result.durationMs} ms · ${result.inputTokens}/${result.outputTokens} tokens · $${cost}_`
}

async function compare(models: string[]) {
  const captures = await listCaptures()
  if (captures.length === 0) {
    console.log(`No captures in ${CAPTURES_DIR}. Analyze some screens from the app first.`)
    return
  }

  const costByModel = new Map(models.map((model) => [model, 0]))
  const sections: string[] = []

  for (const capture of captures) {
    const image = (await readFile(path.join(CAPTURES_DIR, capture))).toString('base64')
    const section = [`## ${capture}\n\n![${capture}](${capture})`]
    for (const model of models) {
      console.log(`${capture} · ${model}`)
      try {
        const result = await analyzeScreen(image, { apiKey: getConfig().anthropicApiKey, model, effort: 'low', language: 'es' })
        costByModel.set(model, costByModel.get(model)! + (result.costUsd ?? 0))
        section.push(`### ${model}\n\n${formatResult(result)}`)
      } catch (error) {
        section.push(`### ${model}\n\nError: ${String(error)}`)
      }
    }
    sections.push(section.join('\n\n'))
  }

  const summary = [...costByModel].map(([model, cost]) => `| ${model} | $${cost.toFixed(4)} |`).join('\n')
  const report = `# Model comparison\n\n| Model | Total cost |\n|---|---|\n${summary}\n\n${sections.join('\n\n')}\n`
  const reportPath = path.join(CAPTURES_DIR, `report-${Date.now()}.md`)
  await writeFile(reportPath, report)
  console.log(`Report: ${reportPath}`)
}

const requestedModels = process.argv.slice(2)
await compare(requestedModels.length > 0 ? requestedModels : DEFAULT_MODELS)
