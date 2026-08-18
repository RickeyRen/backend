import { createZodDto } from 'nestjs-zod';

import { UninstallNodeWarpCommand } from '@contract/commands';

export class UninstallNodeWarpRequestParamDto extends createZodDto(
    UninstallNodeWarpCommand.RequestParamSchema,
) {}
export class UninstallNodeWarpResponseDto extends createZodDto(
    UninstallNodeWarpCommand.ResponseSchema,
) {}
