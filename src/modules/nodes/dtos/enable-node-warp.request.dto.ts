import { EnableNodeWarpCommand } from '@contract/commands';
import { createZodDto } from 'nestjs-zod';

export class EnableNodeWarpRequestParamDto extends createZodDto(
    EnableNodeWarpCommand.RequestParamSchema,
) {}
export class EnableNodeWarpResponseDto extends createZodDto(EnableNodeWarpCommand.ResponseSchema) {}
