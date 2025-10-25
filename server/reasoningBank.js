/**
 * ReasoningBank -> Firestore connector
 * Requires GOOGLE_APPLICATION_CREDENTIALS env var pointing to service account JSON.
 */

const { Firestore } = require('@google-cloud/firestore');
const { v4: uuidv4 } = require('uuid');

const projectId = process.env.GCP_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
const firestore = new Firestore({ projectId });

async function saveToReasoningBank({ type, artifact }) {
  const id = uuidv4();
  const docRef = firestore.collection('reasoning_bank').doc(id);
  const payload = {
    id,
    type,
    artifact,
    created_at: new Date().toISOString()
  };
  await docRef.set(payload);
  return { id, stored: true };
}

module.exports = { saveToReasoningBank };
