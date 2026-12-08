import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

jest.setTimeout(30000);

describe('Library API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patronToken: string;
  let librarianToken: string;
  let spaceId: number;
  const run = Date.now();

  async function signUp(label: string, role?: string): Promise<string> {
    const email = `${label}-${run}@test.com`;
    const body: Record<string, string> = {
      email,
      password: 'pass1234',
      name: 'Tester',
    };
    await request(app.getHttpServer()).post('/auth/register').send(body);
    if (role) await prisma.user.update({ where: { email }, data: { role } });
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'pass1234' });
    expect(res.body.access_token).toBeDefined();
    return res.body.access_token;
  }

  const book = (token: string, start: string, end: string) =>
    request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ spaceId, date: '2031-03-10', startTime: start, endTime: end });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    prisma = app.get(PrismaService);
    patronToken = await signUp('patron');
    librarianToken = await signUp('librarian', 'LIBRARIAN');
    const space = await prisma.space.create({
      data: { name: `E2E room ${run}`, capacity: 2 },
    });
    spaceId = space.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({ where: { spaceId } });
    await prisma.space.delete({ where: { id: spaceId } });
    await prisma.user.deleteMany({ where: { email: { endsWith: `-${run}@test.com` } } });
    await app.close();
  });

  describe('role checks', () => {
    it('rejects POST /bookings without a token (401)', () =>
      request(app.getHttpServer())
        .post('/bookings')
        .send({ spaceId, date: '2031-03-10', startTime: '09:00', endTime: '10:00' })
        .expect(401));

    it('blocks a patron from updating a borrow request (403)', () =>
      request(app.getHttpServer())
        .patch('/borrow-requests/1')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ status: 'BORROWED' })
        .expect(403));

    it('blocks a patron from the admin bookings list (403)', () =>
      request(app.getHttpServer())
        .get('/admin/bookings')
        .set('Authorization', `Bearer ${patronToken}`)
        .expect(403));

    it('lets a librarian view the admin bookings list (200)', () =>
      request(app.getHttpServer())
        .get('/admin/bookings')
        .set('Authorization', `Bearer ${librarianToken}`)
        .expect(200));
  });

  describe('booking conflicts', () => {
    it('accepts a free time slot (201)', () =>
      book(patronToken, '10:00', '11:00').expect(201));

    it('rejects an overlapping slot (409)', () =>
      book(patronToken, '10:30', '11:30').expect(409));

    it('accepts a back-to-back slot (201)', () =>
      book(patronToken, '11:00', '12:00').expect(201));

    it('rejects an end time before the start time (400)', () =>
      book(patronToken, '15:00', '14:00').expect(400));
  });

  describe('reviews', () => {
    it('rejects a rating outside 1 to 5 (400)', () =>
      request(app.getHttpServer())
        .post('/books/1/reviews')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ rating: 9 })
        .expect(400));

    it('rejects a review without a token (401)', () =>
      request(app.getHttpServer())
        .post('/books/1/reviews')
        .send({ rating: 5 })
        .expect(401));
  });
});
