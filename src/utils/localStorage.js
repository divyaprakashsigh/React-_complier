const PREFIX = 'cipherstudio:projects:'

export function saveProjectToLocalStorage(projectId, payload) {
  try {
    localStorage.setItem(PREFIX + projectId, JSON.stringify(payload))
  } catch (e) {
    console.error('Failed to save project', e)
  }
}

export function loadProjectFromLocalStorage(projectId) {
  try {
    const raw = localStorage.getItem(PREFIX + projectId)
    if (!raw) return null
    return JSON.parse(raw)
  } catch (e) {
    console.error('Failed to load project', e)
    return null
  }
}
