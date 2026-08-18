import { z } from 'zod';

import { NODES_ROUTES, REST_API } from '../../../api';
import { getEndpointDetails } from '../../../constants';
import { NodeResponseSchema } from '../node.response';

export namespace UninstallNodeWarpCommand {
    export const url = REST_API.NODES.ACTIONS.WARP.UNINSTALL;
    export const TSQ_url = url(':uuid');

    export const endpointDetails = getEndpointDetails(
        NODES_ROUTES.ACTIONS.WARP.UNINSTALL(':uuid'),
        'post',
        'Uninstall WARP from a node',
        { scope: 'warp-uninstall', kind: 'write' },
    );

    export const RequestParamSchema = z.object({
        uuid: z.uuid(),
    });

    export const ResponseSchema = NodeResponseSchema;

    export type RequestParam = z.infer<typeof RequestParamSchema>;
    export type Response = z.infer<typeof ResponseSchema>;
}
