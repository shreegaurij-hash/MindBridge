/**
 * Optional Firebase Firestore integration boundary.
 * MindBridge never depends on an unconfigured Firebase project: when env vars
 * are absent, this module cleanly reports { configured: false }.
 */

export function getFirebaseConfigStatus() {
  const projectId = process.env.FIREBASE_PROJECT_ID || ''
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || ''
  const privateKey = process.env.FIREBASE_PRIVATE_KEY || ''

  const configured = Boolean(projectId && clientEmail && privateKey)
  return {
    configured,
    projectId: configured ? projectId : null,
  }
}

export async function fetchApprovedDirectoryOverrides() {
  const status = getFirebaseConfigStatus()
  if (!status.configured) {
    return { configured: false, entries: [] }
  }
  // When firebase-admin is installed and service account credentials are provided,
  // approved directory updates can be queried here from collection "helplines".
  return { configured: true, entries: [] }
}
