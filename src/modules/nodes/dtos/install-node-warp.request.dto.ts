import { InstallNodeWarpCommand } from '@contract/commands';
import { createZodDto } from 'nestjs-zod';

export class InstallNodeWarpRequestParamDto extends createZodDto(
    InstallNodeWarpCommand.RequestSchema,
) {}
export class InstallNodeWarpResponseDto extends createZodDto(
    InstallNodeWarpCommand.ResponseSchema,
) {}
