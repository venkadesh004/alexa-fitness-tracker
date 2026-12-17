import {
  BadRequestException,
  Controller,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  Post,
  RawBodyRequest,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import {
  SkillRequestSignatureVerifier,
  TimestampVerifier,
} from 'ask-sdk-express-adapter';
import { AlexaService } from './alexa.service';

interface AlexaEnvelope {
  context?: {
    System?: {
      application?: {
        applicationId?: string;
      };
    };
  };
  session?: {
    application?: {
      applicationId?: string;
    };
  };
  request: {
    type: string;
    timestamp?: string;
    intent?: {
      name: string;
      slots?: Record<string, { value?: string }>;
    };
  };
}

@Controller('alexa')
export class AlexaController {
  private readonly signatureVerifier = new SkillRequestSignatureVerifier();

  private readonly timestampVerifier = new TimestampVerifier();

  constructor(private readonly alexaService: AlexaService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async handleAlexaRequest(@Req() req: RawBodyRequest<Request>) {
    const rawBody = req.rawBody?.toString('utf8');

    if (!rawBody) {
      throw new BadRequestException('Missing request body');
    }

    let body: AlexaEnvelope;

    try {
      body = JSON.parse(rawBody) as AlexaEnvelope;

      if (!body.request || typeof body.request.type !== 'string') {
        throw new BadRequestException('Invalid Alexa request envelope');
      }
    } catch {
      throw new BadRequestException('Invalid JSON request');
    }

    const expectedSkillId = process.env.ALEXA_SKILL_ID;

    if (!expectedSkillId) {
      throw new InternalServerErrorException(
        'ALEXA_SKILL_ID is not configured',
      );
    }

    const receivedSkillId =
      body.context?.System?.application?.applicationId ??
      body.session?.application?.applicationId;

    if (receivedSkillId !== expectedSkillId) {
      throw new UnauthorizedException('Invalid Alexa skill ID');
    }

    try {
      await this.signatureVerifier.verify(rawBody, req.headers);
      await this.timestampVerifier.verify(rawBody);
    } catch {
      throw new UnauthorizedException('Alexa request verification failed');
    }

    return this.alexaService.handleRequest(body);
  }
}
