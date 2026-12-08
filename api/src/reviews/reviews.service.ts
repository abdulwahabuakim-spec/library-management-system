import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

export function averageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((a, b) => a + b, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  private async ensureBook(bookId: number) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException('Book not found');
  }

  async upsert(userId: number, bookId: number, dto: CreateReviewDto) {
    await this.ensureBook(bookId);
    return this.prisma.review.upsert({
      where: { userId_bookId: { userId, bookId } },
      create: { userId, bookId, rating: dto.rating, comment: dto.comment },
      update: { rating: dto.rating, comment: dto.comment },
    });
  }

  async findForBook(bookId: number) {
    await this.ensureBook(bookId);
    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    });
    return {
      average: averageRating(reviews.map((r) => r.rating)),
      count: reviews.length,
      reviews,
    };
  }

  async remove(id: number, user: { userId: number; role: string }) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');
    if (review.userId !== user.userId && user.role !== 'LIBRARIAN') {
      throw new ForbiddenException('You can only delete your own review');
    }
    await this.prisma.review.delete({ where: { id } });
    return { deleted: true };
  }
}
