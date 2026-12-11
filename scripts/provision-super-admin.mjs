/**
 * Secure Initial Super Admin Provisioning Script
 * Run locally in a trusted operator environment with Application Default Credentials:
 *
 *   export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account.json"
 *   node scripts/provision-super-admin.mjs --email "admin@company.com" --name "System Owner"
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i += 2) {
    const key = argv[i]?.replace(/^--/, '');
    const val = argv[i + 1];
    if (key && val) out[key] = val;
  }
  return out;
}

const args = parseArgs(process.argv);
if (!args.email || !args.name) {
  console.error('Usage: node scripts/provision-super-admin.mjs --email <email> --name <name>');
  process.exit(1);
}

const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const app = initializeApp({
  credential: applicationDefault(),
  projectId: firebaseConfig.projectId,
});

const auth = getAuth(app);
const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

async function main() {
  const user = await auth.getUserByEmail(args.email);
  await auth.setCustomUserClaims(user.uid, { role: 'super_admin' });

  await db.doc(`admins/${user.uid}`).set(
    {
      uid: user.uid,
      email: user.email,
      name: args.name,
      role: 'super_admin',
      active: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  console.log(`Provisioned Super Admin: ${user.email} (UID: ${user.uid})`);
}

main().catch((err) => {
  console.error('Provisioning failed:', err);
  process.exit(1);
});
