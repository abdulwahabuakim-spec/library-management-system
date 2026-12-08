import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private service: BookingsService) {}

  @Post('bookings')
  create(@Request() req, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.userId, dto);
  }

  @Get('bookings/mine')
  mine(@Request() req) {
    return this.service.findMine(req.user.userId);
  }

  @Get('spaces')
  spaces() {
    return this.service.findSpaces();
  }

  @Get('admin/bookings')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  adminList() {
    return this.service.findAll();
  }
}
