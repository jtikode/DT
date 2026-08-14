import { createReadStream } from "node:fs";
import { google } from "googleapis";

// Authenticates as jtikode@gmail.com via a long-lived OAuth refresh token
// (not a service account — personal Gmail accounts have no storage quota to
// grant a service account, confirmed via a live 403 GaxiosError). Files are
// uploaded under the user's own Drive quota, scoped to just the files this
// app creates (drive.file scope).
const DRIVE_FOLDER_ID = "1rbtKo6xZ6rLwfs_oDpI2wVXjh9MYYP4q";
const DRIVE_RETENTION_DAYS = 30;

function getDriveClient() {
  const { GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REFRESH_TOKEN } = process.env;
  if (!GOOGLE_OAUTH_CLIENT_ID || !GOOGLE_OAUTH_CLIENT_SECRET || !GOOGLE_OAUTH_REFRESH_TOKEN) {
    return null;
  }
  const oauth2Client = new google.auth.OAuth2(GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET);
  oauth2Client.setCredentials({ refresh_token: GOOGLE_OAUTH_REFRESH_TOKEN });
  return google.drive({ version: "v3", auth: oauth2Client });
}

/**
 * Uploads a backup file to the shared Google Drive folder and prunes
 * anything older than DRIVE_RETENTION_DAYS there, mirroring the local
 * retention policy. A no-op (with a log line, not an error) if the OAuth
 * credentials aren't present — local-only backups still work without it.
 */
export async function uploadBackupToDrive(filePath: string, fileName: string): Promise<void> {
  const drive = getDriveClient();
  if (!drive) {
    console.log("Google OAuth credentials not set — skipping Drive upload.");
    return;
  }

  await drive.files.create({
    requestBody: { name: fileName, parents: [DRIVE_FOLDER_ID] },
    media: { mimeType: "application/json", body: createReadStream(filePath) },
    fields: "id",
  });
  console.log(`Uploaded ${fileName} to Google Drive.`);

  const cutoffIso = new Date(Date.now() - DRIVE_RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await drive.files.list({
    q: `'${DRIVE_FOLDER_ID}' in parents and createdTime < '${cutoffIso}' and trashed = false`,
    fields: "files(id, name)",
  });
  const stale = data.files ?? [];
  for (const file of stale) {
    if (!file.id) continue;
    await drive.files.delete({ fileId: file.id });
  }
  if (stale.length > 0) {
    console.log(`Pruned ${stale.length} Drive backup(s) older than ${DRIVE_RETENTION_DAYS} days.`);
  }
}
