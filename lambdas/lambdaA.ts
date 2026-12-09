/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event  } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    const message = JSON.parse(record.Sns.Message) as Event;

    const eventItem: DBEventItem = {
      ...message,
      venueType: record.Sns.MessageAttributes.venue_type.Value as DBEventItem["venueType"],
      eventType: record.Sns.MessageAttributes.event_type.Value as DBEventItem["eventType"],
    };

    if (eventItem.eventType === "Sport" && eventItem.venueType === "Theatre") {
      throw new Error("A Sport event cannot be held in a Theatre venue.");
    }

    await ddbDocClient.send(
        new PutCommand({
          TableName: process.env.TABLE_NAME,
          Item: eventItem,
        })
        );
      }
};