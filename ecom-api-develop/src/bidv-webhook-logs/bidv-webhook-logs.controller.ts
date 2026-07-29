import { Body, Controller, Post, Req, HttpCode } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BidvWebhookLogsService } from './bidv-webhook-logs.service';
import {
  BidvWebhookGetBillDto,
  BidvWebhookPayBillDto,
} from './dto/bidv-webhook-logs.dto';
import { Request } from 'express';
import { BIDV_WEBHOOK_RESPONSE } from './constants/bidv-webhook-logs.constant';

@ApiTags('Bidv Webhook')
@Controller({
  path: 'bidv-gtech',
  version: '1',
})
export class BidvWebhookController {
  constructor(
    private readonly bidvWebhookLogsService: BidvWebhookLogsService,
  ) {}

  @Post('getbill')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Bidv webhook get bill',
  })
  async getBill(@Body() body: BidvWebhookGetBillDto, @Req() req: Request) {
    try {
      return await this.bidvWebhookLogsService.getBill(
        req.path,
        req.headers,
        body,
      );
    } catch (error) {
      console.log('🚀 ~ bidv-webhook-logs.controller.ts:21: error=', error);

      return BIDV_WEBHOOK_RESPONSE.INTERNAL_SERVER_ERROR;
    }
  }

  @Post('paybill')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Bidv webhook pay bill',
  })
  async payBill(@Body() body: BidvWebhookPayBillDto, @Req() req: Request) {
    try {
      return await this.bidvWebhookLogsService.payBill(
        req.path,
        req.headers,
        body,
      );
    } catch (error) {
      console.log('🚀 ~ bidv-webhook-logs.controller.ts:37: error=', error);
      return BIDV_WEBHOOK_RESPONSE.INTERNAL_SERVER_ERROR;
    }
  }
}
