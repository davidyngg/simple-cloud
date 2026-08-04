"use server";

import argon2id from "argon2";
import { redirect } from "next/navigation";
import { createNewUser, getUserByEmail, createUploadRecord, addRecipients, getUploadsByEmail, getRecipientsByKey } from "./dynamodb";
import { createSession, destroySession, getSession } from "./session";
import { createUploadUrl } from "./s3";
import type { UploadSummary } from "./definitions";

export type AuthState = {
  error?: string  // Emails already registered, wrong password, and etc.
};

export async function signup(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");

  // Make sure fields are valid
  if (typeof name !== "string" || !name.trim()) {
    return { error: "Enter a valid name"};
  }
  if (typeof email !== "string" || !email.includes("@")) {
    return { error: "Enter a valid email" };
  }
  if (typeof password !== "string" || password.length <= 5) {
    return { error: "Enter a password of 5+ characters"};
  }

  // Hash the password for storage
  const passwordHash = await argon2id.hash(password)

  try {
    await createNewUser(name.trim(), email.toLowerCase(), passwordHash);
  } catch (err) {
    if ((err as Error).name === "ConditionalCheckFailedException") {
      return { error: "Email already registered" };
    }
    throw err;
  }

  // Log the new user in and send them home.
    await createSession({ name: name.trim(), email: email.toLowerCase() });
    redirect("/home");
}

export async function login(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return { error: "Enter your email and password" };
  }

  // Retreive user's information
  const record = await getUserByEmail(email.toLowerCase());
  const match = record && (await argon2id.verify(record.passwordHash, password));

  if (!match) {
    return { error: "Invalid email or password" };
  }

  await createSession({ name: record.name, email: record.email });
  redirect("/home");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export type UploadState = {
    error?: string
    url?: string      // Pre-signed PUT URL for the browser.
    key?: string      // The s3-key, in case the client wants it.
};

export async function createUpload(formData: FormData): Promise<UploadState> {
  const user = await getSession();
  if (!user) {
    return { error: "You must be logged in to upload" };
  }

  const filename = formData.get("filename");
  const size = Number(formData.get("size"));
  const rawType = formData.get("contentType");
  const contentType = (typeof rawType === "string" && rawType) || "application/octet-stream";
  if (typeof filename !== "string" || !filename.trim() || !Number.isFinite(size) || size <= 0) {
    return { error: "Choose a file to upload" };
  }

  // Collect and validate recipient emails.
  const emails = ['recipient1', 'recipient2', 'recipient3', 'recipient4', 'recipient5']
    .map((name) => formData.get(name))
    .filter((email): email is string => typeof email === "string")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.length > 0);

  if (emails.length === 0) {
    return { error: "Enter at least one recipient email" };
  }
  if (emails.some((e) => !e.includes("@"))) {
    return { error: "Enter valid recipient emails" };
  }

  // Make a unique S3 key and sanitize the filename.
  const key = `uploads/${crypto.randomUUID()}/${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  await createUploadRecord({
    host_email: user.email,
    filename: filename,
    size: size,
    s3_key: key,
  });
  await addRecipients(key, emails, {
    host_name: user.name,
    host_email: user.email,
    filename: filename,
    size: size,
  });

  // Give the browser a pre-signed URL so it can PUT the file straight to S3
  // and not fail on larger file uploads.
  const url = await createUploadUrl(key, contentType);

  return { url, key };
}

export async function getMyUploads(): Promise<UploadSummary[]> {
  const user = await getSession();
  if (!user) {
    return []; // Not logged in, nothing to show.
  }
  const uploads = await getUploadsByEmail(user.email);
  // Attach each upload's recipient count (one Query per upload, fine at this scale).
  return Promise.all(
    uploads.map(async (upload) => ({
      ...upload,
      recipientCount: (await getRecipientsByKey(upload.s3_key)).length,
    }))
  );
}
