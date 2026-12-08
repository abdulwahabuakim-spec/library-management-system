import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const FINE_RATE_PER_DAY = 500;
const LOAN_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const ACTIVE: BorrowStatus[] = [
  BorrowStatus.REQUESTED,
  BorrowStatus.APPROVED,
  BorrowStatus.BORROWED,
];

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });
    if (!book) throw new NotFoundException('Book not found');

    const existing = await this.prisma.borrowRequest.findFirst({
      where: { userId, bookId: book.id, status: { in: ACTIVE } },
    });
    if (existing) {
      throw new ConflictException(
        'You already have an active request for this book',
      );
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestDate: 'desc' },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Borrow request not found');

    const now = new Date();
    const data: Prisma.BorrowRequestUpdateInput = { status };

    if (status === BorrowStatus.BORROWED) {
      data.dueDate =
        request.dueDate ?? new Date(now.getTime() + LOAN_DAYS * MS_PER_DAY);
    }

    if (status === BorrowStatus.RETURNED) {
      if (
        request.status !== BorrowStatus.BORROWED &&
        request.status !== BorrowStatus.OVERDUE
      ) {
        throw new BadRequestException(
          'Only borrowed or overdue books can be marked returned',
        );
      }
      data.returnDate = now;
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, now, FINE_RATE_PER_DAY)
        : 0;
    }

    return this.prisma.borrowRequest.update({ where: { id }, data });
  }
}
