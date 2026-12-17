import type { Messages } from '../es'

export const server: Messages['server'] = {
  errors: {
    'missing-api-key': 'The Claude API key is missing: add it in Settings (⚙)',
    'invalid-request': 'Invalid request',
    'invalid-settings': 'Invalid settings',
    'invalid-api-key': 'The API key is not valid',
    'permission-denied': 'The API key is not allowed to use this model',
    'rate-limited': 'Usage limit reached. Wait a moment or check your credits',
    'bad-request': 'The API rejected the request',
    'connection-failed': 'Could not connect to the Anthropic API',
    'analysis-failed': 'The screen could not be analyzed',
    refused: 'The model refused to analyze the image',
    truncated: 'The response was cut off for length',
    'invalid-format': 'The response does not have the expected format',
    'voicevox-unavailable': 'VOICEVOX is not available',
    'speech-failed': 'VOICEVOX could not generate the audio',
    'cannot-open-folder': 'Opening folders is not supported on this system',
    'rom-not-found': 'That ROM does not exist',
    'no-api-key-configured': 'No API key is configured',
  },
  unreachable: 'The server is not responding',
  unknownError: (status) => `Error ${status}`,
  apiKeyWorks: (model) => `The API key works and has access to ${model}`,
}
