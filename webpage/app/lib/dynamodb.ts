import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb"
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

export const addRecipients = async (s3Key: string, emails: string[]) => {
  await Promise.all(
    emails.map((email) => {
      const recipient: Recipient = {
        s3_key: s3Key,
        email: email,
        status: "pending",
      }
      const command = new PutCommand({
        TableName: RECIPIENTS_TABLE,
        Item: recipient,
      })
      return docClient.send(command);
    })
  );
}