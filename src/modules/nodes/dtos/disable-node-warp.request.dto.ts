import { createZodDto } from 'nestjs-zod';

import { DisableNodeWarpCommand } from '@contract/commands';

export class DisableNodeWarpRequestParamDto extends createZodDto(
    DisableNodeWarpCommand.RequestParamSchema,
) {}
export class DisableNodeWarpResponseDto extends createZodDto(
    DisableNodeWarpCommand.ResponseSchema,
) {}
