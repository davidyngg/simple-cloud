export type UserRecord = {
  name: string;
  email: string;
  passwordHash: string;
};

export type UserPublic = {
  name: string;
  email: string;
};

export type Upload = {
  host_email: string;
  filename: string;
  size: number;
  s3_key: string;
};

export type UploadSummary = Upload & {
  recipientCount: number;
};

export type Recipient = {
  s3_key: string;
  email: string;
  status: "pending" | "sent" | "downloaded" | "failed";
  token: string;
  host_name: string;
  host_email: string;
  filename: string;
  size: number;
};