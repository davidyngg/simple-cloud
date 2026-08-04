import { NextRequest, NextResponse } from "next/server";
import { getRecipientByToken, updateRecipientStatus } from "../../lib/dynamodb";
import { createDownloadUrl } from "../../lib/s3";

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

  const url = await createDownloadUrl(recipient.s3_key, recipient.filename);
  return NextResponse.redirect(url, 302);
}
