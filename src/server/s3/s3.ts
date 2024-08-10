import { env } from "@/env.mjs";
import { ContentType } from "@/utils/contentTypes";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createId } from "@paralleldrive/cuid2";

const s3Client = new S3Client({
  region: "eu-central-1",
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});

const bucket = env.MEDIA_BUCKET;

export const getPresignedGetUrl = async ({
  key,
  downloadFileName,
}: {
  key: string;
  downloadFileName?: string;
}) => {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
    ResponseCacheControl: "public, max-age=604800, immutable",
    ResponseContentDisposition: downloadFileName
      ? `attachment; filename="${downloadFileName}"`
      : undefined,
  });

  // Enable caching in the browser. Freeze time and set it to the last
  // full hour such that the generated URL looks the same and
  // can be cached by the browser
  const signingDate = new Date();
  signingDate.setMinutes(0);
  signingDate.setSeconds(0);
  signingDate.setMilliseconds(0);

  const url = await getSignedUrl(s3Client, command, {
    expiresIn: 60 * 61,
    signingDate,
  });

  return url;
};

export const deleteObject = async ({ key }: { key: string }) => {
  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  await s3Client.send(command);
};

export const getPresignedPutUrl = async ({
  organizationId,
  folder,
  mime,
}: {
  organizationId: string;
  folder: string;
  mime: ContentType;
}) => {
  // Remove leading and trailing slashes
  const cleanedFolder = folder.replace(/^\/+|\/+$/g, "");

  const key = `organizations/${organizationId}/${cleanedFolder}/${createId()}.${
    mime.split("/")[1]
  }`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: mime,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

  return { key, url };
};
