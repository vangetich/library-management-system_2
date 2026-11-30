import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/client/index.js';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

function isbn13(sequence: number): string {
  const firstTwelve = `978${String(sequence).padStart(9, '0')}`;
  const sum = [...firstTwelve].reduce(
    (total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3),
    0,
  );
  return `${firstTwelve}${(10 - (sum % 10)) % 10}`;
}

const seedData = {
  Fantasy: [
    ['The Hobbit', 'J.R.R. Tolkien'],
    ['A Wizard of Earthsea', 'Ursula K. Le Guin'],
    ['The Name of the Wind', 'Patrick Rothfuss'],
    ['The Fifth Season', 'N.K. Jemisin'],
  ],
  Mystery: [
    ['The Hound of the Baskervilles', 'Arthur Conan Doyle'],
    ['The Murder of Roger Ackroyd', 'Agatha Christie'],
    ['The Big Sleep', 'Raymond Chandler'],
    ['The Girl with the Dragon Tattoo', 'Stieg Larsson'],
  ],
  Science: [
    ['A Brief History of Time', 'Stephen Hawking'],
    ['The Selfish Gene', 'Richard Dawkins'],
    ['Cosmos', 'Carl Sagan'],
    ['The Gene', 'Siddhartha Mukherjee'],
  ],
  History: [
    ['Sapiens', 'Yuval Noah Harari'],
    ['The Silk Roads', 'Peter Frankopan'],
    ['The Wright Brothers', 'David McCullough'],
    ['Team of Rivals', 'Doris Kearns Goodwin'],
  ],
} as const;

const reviewSeeds = [
  {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    genre: 'Fantasy',
    rating: 5,
    comment: 'A wonderful adventure and a great start to the collection.',
  },
  {
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    genre: 'History',
    rating: 4,
    comment: 'An engaging overview of human history.',
  },
] as const;

async function main() {
  let insertedBooks = 0;
  let isbnSequence = 0;
  const genreIds = new Map<string, number>();

  for (const [genreName, books] of Object.entries(seedData)) {
    const genre = await prisma.genre.upsert({
      where: { name: genreName },
      update: {},
      create: { name: genreName },
    });
    genreIds.set(genreName, genre.id);

    for (const [title, author] of books) {
      isbnSequence++;
      const existing = await prisma.book.findFirst({
        where: { title, author, genreId: genre.id },
      });
      if (!existing) {
        await prisma.book.create({
          data: { title, author, genreId: genre.id, isbn: isbn13(isbnSequence), totalCopies: 1 },
        });
        insertedBooks++;
      }
    }
  }

  const reader = await prisma.user.upsert({
    where: { email: 'library.reader@example.com' },
    update: { name: 'Sample Reader', role: 'PATRON', password: await bcrypt.hash(randomBytes(32).toString('hex'), 12) },
    create: {
      email: 'library.reader@example.com',
      password: await bcrypt.hash(randomBytes(32).toString('hex'), 12),
      name: 'Sample Reader',
      role: 'PATRON',
    },
  });

  const librarianEmail = process.env.LIBRARIAN_EMAIL;
  const librarianPassword = process.env.LIBRARIAN_PASSWORD;
  if (!librarianEmail || !librarianPassword || librarianPassword.length < 12) {
    throw new Error('Set LIBRARIAN_EMAIL and a LIBRARIAN_PASSWORD of at least 12 characters before seeding.');
  }
  await prisma.user.upsert({
    where: { email: librarianEmail },
    update: { role: 'LIBRARIAN', password: await bcrypt.hash(librarianPassword, 12) },
    create: { email: librarianEmail, role: 'LIBRARIAN', password: await bcrypt.hash(librarianPassword, 12) },
  });

  for (const review of reviewSeeds) {
    const genreId = genreIds.get(review.genre);
    if (genreId === undefined) throw new Error(`Missing genre ${review.genre}`);
    const book = await prisma.book.findFirst({
      where: { title: review.title, author: review.author, genreId },
    });
    if (!book) throw new Error(`Missing seeded book ${review.title}`);

    await prisma.review.upsert({
      where: { bookId_userId: { bookId: book.id, userId: reader.id } },
      update: { rating: review.rating, comment: review.comment },
      create: {
        bookId: book.id,
        userId: reader.id,
        rating: review.rating,
        comment: review.comment,
      },
    });
  }

  console.log(
    `Seed complete: ${Object.keys(seedData).length} genres, 16 books (${insertedBooks} newly inserted), ${reviewSeeds.length} reviews.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
