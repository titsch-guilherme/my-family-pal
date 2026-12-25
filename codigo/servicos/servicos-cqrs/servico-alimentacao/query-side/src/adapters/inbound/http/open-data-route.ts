import type { ServiceApp } from '@mfp/service-kit';
import { NotFoundError } from '@mfp/service-kit/errors';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

export const OPEN_FOOD_FACTS_PATH = `/api/${SERVICE_SLUG}/v${API_MAJOR}/open-data/open-food-facts`;

/**
 * Public download of the Open Food Facts products as they are in the catalog (RN-IDF-SOBRE-009, RF-IDF-SOBRE-005 C06):
 * no login and nothing of a family. The installed apps have this address, so it does not change; the file is far over
 * the size of a Lambda answer, so it redirects to the bucket.
 */
export const registerOpenDataRoute = (app: ServiceApp, openCopy: () => Promise<string | undefined>): void => {
  app.route({
    method: 'GET',
    url: OPEN_FOOD_FACTS_PATH,
    onRequest: (request, _reply, done) => {
      request.operation = 'DownloadOpenFoodFacts';
      done();
    },
    handler: async (_request, reply) => {
      const address = await openCopy();
      if (!address) throw new NotFoundError('No open copy is published.', 'open-copy-not-found');
      return reply.header('cache-control', 'no-store').redirect(address, 302);
    },
  });
};
