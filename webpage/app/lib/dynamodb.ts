import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, DeleteCommand, GetCommand, PutCommand, QueryCommand, ScanCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb"
import type { UserRecord, Upload, Recipient } from "./definitions";

const USERS_TABLE = "Users"
const UPLOADS_TABLE = "Uploads"
const RECIPIENTS_TABLE = "Recipients"

const dbClient = new DynamoDBClient({
  region: process.env.AWS_REGION
})
const docClient = DynamoDBDocumentClient.from(dbClient)

export const createNewUser = async (userName: string, email: string, passwordHash: string) => {
  const command = new PutCommand({
    TableName: USERS_TABLE,
    ConditionExpression: "attribute_not_exists(email)",
    Item: {
      name: userName,
      email: email,
      passwordHash: passwordHash,
    },
  })
  const response = await docClient.send(command);
  console.log(response);
  return response
}

export const getUserByEmail = async (email: string) => {
  const command = new GetCommand({
    TableName: USERS_TABLE,
    Key: { email },
  })
  const response = await docClient.send(command);
  return response.Item as UserRecord | undefined
}

export const createUploadRecord = async (upload: Upload) => {
  const command = new PutCommand({
    TableName: UPLOADS_TABLE,
    Item: upload,
  })
  await docClient.send(command);
}

export const getUploadsByEmail = async (email: string) => {
  const command = new QueryCommand({
    TableName: UPLOADS_TABLE,
    KeyConditionExpression: "host_email = :email",
    ExpressionAttributeValues: {
      ":email": email,
    },
  })
  const response = await docClient.send(command);
  return (response.Items ?? []) as Upload[];
}

export const getRecipientsByKey = async (s3Key: string) => {
  const command = new QueryCommand({
    TableName: RECIPIENTS_TABLE,
    KeyConditionExpression: "s3_key = :key",
    // The download route reads statuses immediately after writing one.
    ConsistentRead: true,
    ExpressionAttributeValues: {
      ":key": s3Key,
    },
  })
  const response = await docClient.send(command);
  return (response.Items ?? []) as Recipient[];
}

export const addRecipients = async (s3Key: string, emails: string[], meta: Omit<Recipient, "s3_key" | "email" | "status" | "token">) => {
  await Promise.all(
    emails.map((email) => {
      const recipient: Recipient = {
        s3_key: s3Key,
        email: email,
        status: "pending",
        token: crypto.randomUUID(),
        ...meta,
      }
      const command = new PutCommand({
        TableName: RECIPIENTS_TABLE,
        Item: recipient,
      })
      return docClient.send(command);
    })
  );
}

export const getRecipientByToken = async (token: string) => {
  const command = new ScanCommand({
    TableName: RECIPIENTS_TABLE,
    // "token" is a reserved word in DynamoDB, so it needs an alias.
    FilterExpression: "#token = :token",
    ExpressionAttributeNames: { "#token": "token" },
    ExpressionAttributeValues: { ":token": token },
  })
  const response = await docClient.send(command);
  return (response.Items ?? [])[0] as Recipient | undefined;
}

export const updateRecipientStatus = async (s3Key: string, email: string, status: Recipient["status"]) => {
  const command = new UpdateCommand({
    TableName: RECIPIENTS_TABLE,
    Key: { s3_key: s3Key, email: email },
    UpdateExpression: "SET #status = :status",
    ExpressionAttributeNames: { "#status": "status" },
    ExpressionAttributeValues: { ":status": status },
  })
  await docClient.send(command);
}

// Removes the Uploads row and every Recipients row for an upload.
export const deleteUploadRecords = async (hostEmail: string, s3Key: string, recipientEmails: string[]) => {
  const commands = [
    new DeleteCommand({ TableName: UPLOADS_TABLE, Key: { host_email: hostEmail, s3_key: s3Key } }),
    ...recipientEmails.map(
      (email) => new DeleteCommand({ TableName: RECIPIENTS_TABLE, Key: { s3_key: s3Key, email: email } })
    ),
  ];
  await Promise.all(commands.map((command) => docClient.send(command)));
}