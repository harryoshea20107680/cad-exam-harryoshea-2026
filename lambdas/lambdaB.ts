import { SNSEvent, SQSHandler } from "aws-lambda";


export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    const recordBody = JSON.parse(record.body);
    const snsEvent = recordBody.requestPayload as SNSEvent;

    for (const snsRecord of snsEvent.Records) {
      const message = JSON.parse(snsRecord.Sns.Message);
      console.log("Rejected event ", JSON.stringify({
        message,
        attributes: snsRecord.Sns.MessageAttributes,
        error: recordBody.responsePayload,
      }));
    }
  }
};
