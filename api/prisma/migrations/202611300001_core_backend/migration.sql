-- Extend the existing library database for the API without dropping columns
-- owned by the existing application (User.username/updatedAt, Book.userId).
CREATE TYPE "Role" AS ENUM ('PATRON', 'LIBRARIAN');

ALTER TABLE "User" ADD COLUMN "password" TEXT;
UPDATE "User" SET "password" = '!' WHERE "password" IS NULL;
ALTER TABLE "User" ALTER COLUMN "password" SET NOT NULL;
ALTER TABLE "User" ADD COLUMN "role" "Role" NOT NULL DEFAULT 'PATRON';

ALTER TABLE "Book" ADD COLUMN "isbn" TEXT;
WITH numbered AS (
  SELECT "id", '978999' || lpad("id"::text, 6, '0') AS body
  FROM "Book"
)
UPDATE "Book" AS book
SET "isbn" = numbered.body || (
  10 - (
    SELECT sum(
      substring(numbered.body FROM digit_position FOR 1)::integer
      * CASE WHEN digit_position % 2 = 1 THEN 1 ELSE 3 END
    )
    FROM generate_series(1, 12) AS digit_position
  ) % 10
)::text
FROM numbered
WHERE book."id" = numbered."id" AND book."isbn" IS NULL;
ALTER TABLE "Book" ALTER COLUMN "isbn" SET NOT NULL;
ALTER TABLE "Book" ADD COLUMN "totalCopies" INTEGER NOT NULL DEFAULT 1;
CREATE UNIQUE INDEX "Book_isbn_key" ON "Book"("isbn");
