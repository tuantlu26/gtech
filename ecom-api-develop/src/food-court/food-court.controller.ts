import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { FoodCourtService } from './food-court.service';
import { CreateFoodOrderDto } from './dto/create-food-order.dto';
import { QrMerchantsWithTaggedItemsResponseDto } from './dto/qr-merchants-response.dto';
import { GetOrderDetailsDto } from './dto/get-order-details.dto';
import { OrderDetailsResponseDto } from './dto/order-details-response.dto';
import { FoodOrder, OrderStatus } from './entities/food-order.entity';
import {
  isQrCodeExpired,
  getQrRemainingTime,
} from '../shared/utils/qr-expiration.utils';
import { NotFoundException, ParseUUIDPipe } from '@nestjs/common';

@ApiTags('Food Court')
@Controller({
  path: 'food-court',
  version: '1',
})
export class FoodCourtController {
  constructor(private readonly foodCourtService: FoodCourtService) {}

  @Post('orders')
  @ApiOperation({
    summary: 'Create a new food order',
    description:
      'Create a food order for a specific table with multiple items from different merchants',
  })
  @ApiBody({ type: CreateFoodOrderDto })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully',
    type: FoodOrder,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid order data or table not found',
  })
  async createOrder(@Body() createFoodOrderDto: CreateFoodOrderDto) {
    return this.foodCourtService.createOrder(createFoodOrderDto);
  }

  @Post('orders/details')
  @ApiOperation({
    summary: 'Get detailed order information',
    description:
      'Retrieve detailed information for multiple orders including merchant and food item details',
  })
  @ApiBody({ type: GetOrderDetailsDto })
  @ApiResponse({
    status: 200,
    description: 'Order details retrieved successfully',
    type: OrderDetailsResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data or empty order IDs array',
  })
  @ApiResponse({
    status: 404,
    description: 'No orders found with the provided IDs',
  })
  async getOrderDetails(@Body() getOrderDetailsDto: GetOrderDetailsDto) {
    const orders = await this.foodCourtService.getOrderDetails(
      getOrderDetailsDto.order_ids,
    );
    return { orders };
  }

  @Get('merchants/qr/:qrCode')
  @ApiOperation({
    summary: 'Get merchants by QR code with food items and tags',
    description:
      'Retrieve all merchants with their food items including tag information and table information using QR code from table',
  })
  @ApiParam({
    name: 'qrCode',
    type: 'string',
    description: 'QR code from the table',
    example: 'QR-T001-XYZ123',
  })
  @ApiResponse({
    status: 200,
    description:
      'Complete menu data with merchants and food items with tags retrieved successfully',
    type: QrMerchantsWithTaggedItemsResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Table not found or inactive',
  })
  async getMerchantsByQR(
    @Param('qrCode') qrCode: string,
  ): Promise<QrMerchantsWithTaggedItemsResponseDto> {
    return this.foodCourtService.getMerchantsByQR(qrCode);
  }

  @Get('orders/:id/qr-status')
  @ApiOperation({
    summary: 'Check QR code status for food order',
    description: 'Check if QR code is still valid and get remaining time',
  })
  @ApiResponse({
    status: 200,
    description: 'QR code status retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  async getFoodOrderQrStatus(@Param('id', ParseUUIDPipe) id: string) {
    const order = await this.foodCourtService.getOrderById(id);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const isExpired = isQrCodeExpired(order.qr_code_expires_at);
    const remainingTime = getQrRemainingTime(order.qr_code_expires_at);

    // If QR is expired but order is still pending, mark it as cancelled
    if (
      isExpired &&
      order.status === OrderStatus.PENDING &&
      order.payment_status === 'pending'
    ) {
      await this.foodCourtService.markOrderAsCancelled(id, 'QR code expired');
    }

    return {
      orderId: id,
      isExpired,
      remainingTimeSeconds: remainingTime,
      expiresAt: order.qr_code_expires_at,
      orderStatus: order.status.toLowerCase(),
      ...(isExpired && {
        message:
          'QR code has expired. Order has been marked as cancelled. Please create a new order.',
      }),
    };
  }
}
