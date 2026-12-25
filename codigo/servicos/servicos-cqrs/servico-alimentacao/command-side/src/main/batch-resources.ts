/** Bucket and queue of the catalog batches (`mfp-<env>-svc-alimentacao`). */
export const batchResources = ({ BATCH_BUCKET: bucket, BATCH_QUEUE_URL: queueUrl }: NodeJS.ProcessEnv): { readonly bucket: string; readonly queueUrl: string } => {
  if (!bucket || !queueUrl) throw new Error('BATCH_BUCKET and BATCH_QUEUE_URL are required.');
  return { bucket, queueUrl };
};
