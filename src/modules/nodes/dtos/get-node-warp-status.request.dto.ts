import { GetNodeWarpStatusCommand } from '@contract/commands';
import { createZodDto } from 'nestjs-zod';

export class GetNodeWarpStatusRequestParamDto extends createZodDto(
    GetNodeWarpStatusCommand.RequestSchema,
) {}
export class GetNodeWarpStatusResponseDto extends createZodDto(
    GetNodeWarpStatusCommand.ResponseSchema,
) {}
