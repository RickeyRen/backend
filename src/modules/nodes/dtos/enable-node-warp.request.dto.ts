import { EnableNodeWarpCommand } from '@contract/commands';
import { createZodDto } from 'nestjs-zod';

export class EnableNodeWarpRequestParamDto extends createZodDto(
    EnableNodeWarpCommand.RequestSchema,
) {}
export class EnableNodeWarpResponseDto extends createZodDto(EnableNodeWarpCommand.ResponseSchema) {}
