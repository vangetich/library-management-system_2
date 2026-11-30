-- Baseline for the existing root application's database schema.
CREATE TABLE "Genre" (
  "id" SERIAL NOT NULL,
  "name" TEXT NOT NULL,
  CONSTRAINT "Genre_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Genre_name_key" ON "Genre"("name");

CREATE TABLE "User" (
  "id" SERIAL NOT NULL,
  "email" TEXT NOT NULL,
  "username" TEXT,
  "name" TEXT,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "Book" (
  "id" SERIAL NOT NULL,
  "title" TEXT NOT NULL,
  "author" TEXT NOT NULL,
  "genreId" INTEGER NOT NULL,
  "userId" INTEGER,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Book_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Book_genreId_idx_8fce6a7b" ON "Book"("genreId");
CREATE INDEX "Book_userId_idx_a489d58a" ON "Book"("userId");

CREATE TABLE "Review" (
  "id" SERIAL NOT NULL,
  "rating" INTEGER NOT NULL,
  "comment" TEXT,
  "bookId" INTEGER NOT NULL,
  "userId" INTEGER NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Review_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Review_bookId_userId_key" UNIQUE ("bookId", "userId")
);
CREATE INDEX "Review_bookId_idx_3eec38a3" ON "Review"("bookId");
CREATE INDEX "Review_userId_idx_a489d58a" ON "Review"("userId");

ALTER TABLE "Book" ADD CONSTRAINT "Book_genreId_fkey"
  FOREIGN KEY ("genreId") REFERENCES "Genre"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "Book" ADD CONSTRAINT "Book_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "Review" ADD CONSTRAINT "Review_bookId_fkey"
  FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "Review" ADD CONSTRAINT "Review_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
