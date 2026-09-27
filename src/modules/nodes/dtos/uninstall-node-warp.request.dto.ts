import { UninstallNodeWarpCommand } from '@contract/commands';
import { createZodDto } from 'nestjs-zod';

export class UninstallNodeWarpRequestParamDto extends createZodDto(
    UninstallNodeWarpCommand.RequestSchema,
) {}
export class UninstallNodeWarpResponseDto extends createZodDto(
    UninstallNodeWarpCommand.ResponseSchema,
) {}
