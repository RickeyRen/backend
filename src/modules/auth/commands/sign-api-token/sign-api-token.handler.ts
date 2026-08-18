import type { IJWTAuthPayload } from '../../interfaces';

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JwtService } from '@nestjs/jwt';

import { TypedConfigService } from '@common/config/app-config';
import { ok, TResult } from '@common/types';
import { ROLE } from '@libs/contracts/constants';

import { SignApiTokenCommand } from './sign-api-token.command';

@CommandHandler(SignApiTokenCommand)
export class SignApiTokenHandler implements ICommandHandler<SignApiTokenCommand, TResult<string>> {
    private readonly appSecret: string;

    constructor(
        private readonly jwtService: JwtService,
        configService: TypedConfigService,
    ) {
        this.appSecret = configService.getOrThrow('APP_SECRET');
    }

    async execute(command: SignApiTokenCommand): Promise<TResult<string>> {
        const payload: IJWTAuthPayload = {
            uuid: command.uuid,
            username: null,
            role: ROLE.API,
        };

        return ok(
            this.jwtService.sign(payload, {
                expiresIn: `${command.expireInDays}d`,
                secret: this.appSecret,
            }),
        );
    }
}
