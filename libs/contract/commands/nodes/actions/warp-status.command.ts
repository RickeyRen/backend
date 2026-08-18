import { z } from 'zod';

import { NODES_ROUTES, REST_API } from '../../../api';
import { getEndpointDetails } from '../../../constants';
import { WarpStatusSchema } from '../../../models';

export namespace GetNodeWarpStatusCommand {
    export const url = REST_API.NODES.ACTIONS.WARP.STATUS;
    export const TSQ_url = url(':uuid');

    export const endpointDetails = getEndpointDetails(
        NODES_ROUTES.ACTIONS.WARP.STATUS(':uuid'),
        'get',
        'Get WARP status for a node',
        { scope: 'warp-status', kind: 'read' },
    );

    export const RequestParamSchema = z.object({
        uuid: z.uuid(),
    });

    export const ResponseSchema = z.object({
        response: WarpStatusSchema,
    });

    export type RequestParam = z.infer<typeof RequestParamSchema>;
    export type Response = z.infer<typeof ResponseSchema>;
}
