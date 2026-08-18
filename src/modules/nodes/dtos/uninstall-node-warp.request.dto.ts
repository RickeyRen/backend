import { UninstallNodeWarpCommand } from '@contract/commands';
import { createZodDto } from 'nestjs-zod';

export class UninstallNodeWarpRequestParamDto extends createZodDto(
    UninstallNodeWarpCommand.RequestParamSchema,
) {}
export class UninstallNodeWarpResponseDto extends createZodDto(
    UninstallNodeWarpCommand.ResponseSchema,
) {}
