import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private service: BorrowRequestsService) {}

  @Post('borrow-requests')
  create(@Request() req, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.userId, dto);
  }

  @Get('borrow-requests/mine')
  mine(@Request() req) {
    return this.service.findMine(req.user.userId);
  }

  @Patch('borrow-requests/:id')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto.status);
  }

  @Get('admin/borrow-requests')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  adminList() {
    return this.service.findAll();
  }

  @Patch('admin/borrow-requests/:id')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  adminUpdate(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto.status);
  }
}
