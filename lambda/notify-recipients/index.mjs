import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

// AWS_REGION is set automatically by the Lambda runtime.
// SES_FROM_EMAIL must be set in the function's environment variables
// to the address verified under SES "Verified identities".
const FROM = process.env.SES_FROM_EMAIL;
const RECIPIENTS_TABLE = "Recipients";

const docClient = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const s3 = new S3Client({});
const ses = new SESv2Client({});

export const handler = async (event) => {
  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    // S3 event keys arrive URL-encoded ("+" instead of spaces).
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));
    await notifyRecipients(bucket, key);
  }
};

const notifyRecipients = async (bucket, key) => {
  // Only "pending" recipients, so a retried event never double-emails anyone.
  const query = new QueryCommand({
    TableName: RECIPIENTS_TABLE,
    KeyConditionExpression: "s3_key = :key",
    FilterExpression: "#status = :pending", // "status" is a reserved word, so alias it.
    ExpressionAttributeNames: { "#status": "status" },
    ExpressionAttributeValues: { ":key": key, ":pending": "pending" },
  });
  const { Items: recipients = [] } = await docClient.send(query);
  if (recipients.length === 0) {
    console.log(`No pending recipients for ${key}`);
    return;
  }

  // Host + file info is denormalized onto every recipient row by the web app.
  const { host_name, host_email, filename, size } = recipients[0];
  const downloadUrl = await createDownloadUrl(bucket, key, filename);

  // One email per recipient, tracking the outcome of each.
  await Promise.all(
    recipients.map(async (recipient) => {
      try {
        await sendDownloadEmail(recipient.email, host_email, host_name, filename, size, downloadUrl);
        await setStatus(key, recipient.email, "sent");
      } catch (err) {
        console.error(`Failed to email ${recipient.email}:`, err);
        await setStatus(key, recipient.email, "failed");
      }
    })
  );
};

const createDownloadUrl = (bucket, key, filename) => {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
    // Downloads with the original filename instead of opening in-browser.
    ResponseContentDisposition: `attachment; filename="${String(filename).replace(/"/g, "")}"`,
  });
  return getSignedUrl(s3, command, { expiresIn: 60 * 60 * 24 * 7 }); // 7 days = SigV4 max
};

const setStatus = async (key, email, status) => {
  const command = new UpdateCommand({
    TableName: RECIPIENTS_TABLE,
    Key: { s3_key: key, email: email },
    UpdateExpression: "SET #status = :status",
    ExpressionAttributeNames: { "#status": "status" },
    ExpressionAttributeValues: { ":status": status },
  });
  await docClient.send(command);
};

// Strips characters that could inject extra headers into the From line.
const sanitizeName = (name) => String(name).replace(/["<>\r\n]/g, "").trim() || "Someone";

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(1)} ${units[i]}`;
};

const sendDownloadEmail = async (to, replyTo, senderName, filename, size, downloadUrl) => {
  const name = sanitizeName(senderName);
  const command = new SendEmailCommand({
    // Always send FROM the website's verified address - never the user's.
    FromEmailAddress: `"${name} via FileDrop" <${FROM}>`,
    ReplyToAddresses: [replyTo],
    Destination: { ToAddresses: [to] },
    Content: {
      Simple: {
        Subject: { Data: `${name} sent you a file`, Charset: "UTF-8" },
        Body: {
          Text: {
            Charset: "UTF-8",
            Data: [
              `${senderName} (${replyTo}) shared a file with you:`,
              ``,
              `${filename} (${formatSize(size)})`,
              ``,
              `Download it here:`,
              downloadUrl,
              ``,
              `This link expires in 7 days. Anyone with the link can download the file.`,
            ].join("\n"),
          },
        },
      },
    },
  });
  await ses.send(command);
};
