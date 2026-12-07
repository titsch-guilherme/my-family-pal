import { registerQuery, type ServiceApp } from '@mfp/service-kit';
import type { GetItemHandler, GetItemResult, ListItemsHandler } from '../../../application/queries.ts';
import type { ItemPage } from '../../../domain/item-view.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import {
  getItemQuerySchema,
  listItemsQuerySchema,
  type GetItemParams,
  type ListItemsParams,
} from './schemas.ts';

export interface HttpHandlers {
  readonly getItem: GetItemHandler;
  readonly listItems: ListItemsHandler;
}

/** Adaptador de entrada HTTP: traduz query string -> caso de uso. Sem regra de negócio aqui. */
export const registerQueryRoutes = (app: ServiceApp, handlers: HttpHandlers): void => {
  registerQuery<GetItemParams, GetItemResult>(app, {
    slug: SERVICE_SLUG,
    major: API_MAJOR,
    name: 'GetItem',
    querySchema: getItemQuerySchema,
    handler: ({ actor, query }) => handlers.getItem({ actor, ...query }),
  });

  registerQuery<ListItemsParams, ItemPage>(app, {
    slug: SERVICE_SLUG,
    major: API_MAJOR,
    name: 'ListItems',
    querySchema: listItemsQuerySchema,
    handler: ({ actor, query }) => handlers.listItems({ actor, ...query }),
  });
};
