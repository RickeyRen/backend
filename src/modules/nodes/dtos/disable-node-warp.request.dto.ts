import { DisableNodeWarpCommand } from '@contract/commands';
import { createZodDto } from 'nestjs-zod';

export class DisableNodeWarpRequestParamDto extends createZodDto(
    DisableNodeWarpCommand.RequestParamSchema,
) {}
export class DisableNodeWarpResponseDto extends createZodDto(
    DisableNodeWarpCommand.ResponseSchema,
) {}
