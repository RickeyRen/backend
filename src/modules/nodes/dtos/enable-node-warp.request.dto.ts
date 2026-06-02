import { createZodDto } from 'nestjs-zod';

import { EnableNodeWarpCommand } from '@contract/commands';

export class EnableNodeWarpRequestParamDto extends createZodDto(
    EnableNodeWarpCommand.RequestParamSchema,
) {}
export class EnableNodeWarpResponseDto extends createZodDto(
    EnableNodeWarpCommand.ResponseSchema,
) {}
