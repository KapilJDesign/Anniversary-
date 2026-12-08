export type ShareResult = 'shared' | 'copied' | 'failed'

/** Opens the phone's share sheet, falling back to copying the text. Must be called from a tap. */
export async function shareText(title: string, text: string): Promise<ShareResult> {
  try {
    if (navigator.share) {
      await navigator.share({ title, text })
      return 'shared'
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'failed'
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
