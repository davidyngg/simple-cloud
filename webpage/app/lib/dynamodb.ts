import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb"
import type { UserRecord } from "./definitions";

const TABLE_NAME = "Users"

const dbClient = new DynamoDBClient({
    region: process.env.AWS_REGION
})
const docClient = DynamoDBDocumentClient.from(dbClient)

export const createNewUser = async (userName: string, email: string, passwordHash: string) => {
    const command = new PutCommand({
        TableName: TABLE_NAME,
        ConditionExpression: "attribute_not_exists(email)",
        Item: {
            name: userName,
            email: email,
            passwordHash: passwordHash,
        },
    })
    try { 
      const response = await docClient.send(command);
      console.log(response);
      return response
   } catch (error) {
    return "Email already registered"
   }
}

export const getUserByEmail = async (email: string) => {
  const command = new GetCommand({
    TableName: TABLE_NAME,
    Key: { email },
  })
  const response = await docClient.send(command);
  return response.Item as UserRecord | undefined
}