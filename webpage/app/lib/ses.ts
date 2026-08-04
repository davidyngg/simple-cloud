import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

const ses = new SESv2Client({
  region: process.env.AWS_REGION, // Must match the region where the identity was verified.
});

// The address verified in the SES console (Verified identities).
const FROM = process.env.SES_FROM_EMAIL;

type DownloadEmailParams = {
  to: string;
  replyTo: string;
  senderName: string;
  filename: string;
  size: number;
  downloadUrl: string;  
};

const sanitizeName = (name: string) => name.replace(/["<>\r\n]/g, "").trim() || "Someone";

// File size is stored as single bytes, format in KB and etc for user readability
const formatSize = (bytes: number) => {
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

export const sendDownloadEmail = async ({ to, replyTo, senderName, filename, size, downloadUrl }: DownloadEmailParams) => {
  const name = sanitizeName(senderName);
  const command = new SendEmailCommand({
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
            ].join("\n"),
          },
        },
      },
    },
  });
  const response = await ses.send(command);
  return response.MessageId;
};
