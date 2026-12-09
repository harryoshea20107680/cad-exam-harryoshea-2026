/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSBatchItemFailure, SQSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";


const ddbDocClient = createDDbDocClient();

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  const batchItemFailures: SQSBatchItemFailure[] = [];

  for (const record of event.Records) {
    try {
      const recordBody = JSON.parse(record.body);
      const order = JSON.parse(recordBody.Message) as Order;

      await ddbDocClient.send(
        new PutCommand({
          TableName: process.env.TABLE_NAME,
          Item: {
            ...order,
            timeStamp: new Date().toString(),
          },
        })
      );
    } catch (error) {
      console.log(`Message ${record.messageId} failed:`, error);
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }

  return { batchItemFailures };
};
