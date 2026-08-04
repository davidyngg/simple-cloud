import { after, NextRequest, NextResponse } from "next/server";
import { getRecipientByToken, getRecipientsByKey, updateRecipientStatus, deleteUploadRecords } from "../../lib/dynamodb";
import { createDownloadUrl, deleteFile } from "../../lib/s3";
import type { Recipient } from "../../lib/definitions";

// Give the last recipient time to reach S3 before the object disappears.
const S3_DELETE_GRACE_MS = 30_000;

// Recipients click the tracked link emailed to them.
// Mark them as "downloaded", then bounce the browser to S3 with a signed URL.
export async function GET(_request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const recipient = await getRecipientByToken(token);
  if (!recipient) {
    return new NextResponse("This download link is not valid.");
  }

  try {
    await updateRecipientStatus(recipient.s3_key, recipient.email, "downloaded");
  } catch (err) {
    // Tracking must never block the actual download.
    console.error("Could not mark recipient as downloaded:", err);
  }

  // Redirect user to actual download url.
  const url = await createDownloadUrl(recipient.s3_key, recipient.filename);

  try {
    await deleteUploadIfComplete(recipient);
  } catch (err) {
    // Cleanup must never block the actual download.
    console.error("Could not clean up completed upload:", err);
  }

  return NextResponse.redirect(url, 302);
}

// Once the last recipient is has downloaded the upload record can be
// immediately deleted and then once the last recipient has gotten time
// to download the file the s3 object can then be deleted.
async function deleteUploadIfComplete(recipient: Recipient) {
  const recipients = await getRecipientsByKey(recipient.s3_key);
  if (recipients.length === 0 || recipients.some((r) => r.status !== "downloaded")) {
    return;
  }

  await deleteUploadRecords(recipient.host_email, recipient.s3_key, recipients.map((r) => r.email));

  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, S3_DELETE_GRACE_MS));
    await deleteFile(recipient.s3_key);
  });
}
