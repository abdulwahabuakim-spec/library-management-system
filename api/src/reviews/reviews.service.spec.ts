import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ReviewsService, averageRating } from './reviews.service';

function makeService() {
  const prisma = {
    book: { findUnique: jest.fn() },
    review: {
      upsert: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  };
  return { prisma, service: new ReviewsService(prisma as any) };
}

describe('averageRating', () => {
  it('returns 0 when there are no ratings', () => {
    expect(averageRating([])).toBe(0);
  });

  it('averages ratings exactly', () => {
    expect(averageRating([5, 4])).toBe(4.5);
  });

  it('rounds to one decimal place', () => {
    expect(averageRating([5, 4, 4])).toBe(4.3);
  });
});

describe('ReviewsService', () => {
  it('rejects a review for a book that does not exist', async () => {
    const { prisma, service } = makeService();
    prisma.book.findUnique.mockResolvedValue(null);
    await expect(service.upsert(1, 99, { rating: 5 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('saves the rating for the logged-in user', async () => {
    const { prisma, service } = makeService();
    prisma.book.findUnique.mockResolvedValue({ id: 7 });
    prisma.review.upsert.mockResolvedValue({ id: 1 });
    await service.upsert(3, 7, { rating: 4, comment: 'Good' });
    expect(prisma.review.upsert).toHaveBeenCalledWith({
      where: { userId_bookId: { userId: 3, bookId: 7 } },
      create: { userId: 3, bookId: 7, rating: 4, comment: 'Good' },
      update: { rating: 4, comment: 'Good' },
    });
  });

  it('returns the average, count and reviews for a book', async () => {
    const { prisma, service } = makeService();
    prisma.book.findUnique.mockResolvedValue({ id: 7 });
    prisma.review.findMany.mockResolvedValue([{ rating: 5 }, { rating: 4 }]);
    const result = await service.findForBook(7);
    expect(result.average).toBe(4.5);
    expect(result.count).toBe(2);
    expect(result.reviews).toHaveLength(2);
  });

  it('rejects deleting another user review', async () => {
    const { prisma, service } = makeService();
    prisma.review.findUnique.mockResolvedValue({ id: 1, userId: 5 });
    await expect(
      service.remove(1, { userId: 9, role: 'PATRON' }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.review.delete).not.toHaveBeenCalled();
  });

  it('lets the owner delete their own review', async () => {
    const { prisma, service } = makeService();
    prisma.review.findUnique.mockResolvedValue({ id: 1, userId: 5 });
    await service.remove(1, { userId: 5, role: 'PATRON' });
    expect(prisma.review.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('lets a librarian delete any review', async () => {
    const { prisma, service } = makeService();
    prisma.review.findUnique.mockResolvedValue({ id: 1, userId: 5 });
    await service.remove(1, { userId: 9, role: 'LIBRARIAN' });
    expect(prisma.review.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});
