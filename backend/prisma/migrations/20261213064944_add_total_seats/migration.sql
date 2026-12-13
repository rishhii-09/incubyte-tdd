-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Event" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "dateTime" DATETIME NOT NULL,
    "ticketPrice" REAL NOT NULL,
    "totalSeats" INTEGER NOT NULL DEFAULT 0,
    "seatsAvailable" INTEGER NOT NULL
);
INSERT INTO "new_Event" ("category", "dateTime", "eventCode", "id", "name", "seatsAvailable", "ticketPrice", "venue") SELECT "category", "dateTime", "eventCode", "id", "name", "seatsAvailable", "ticketPrice", "venue" FROM "Event";
UPDATE "new_Event" SET "totalSeats" = "seatsAvailable";
DROP TABLE "Event";
ALTER TABLE "new_Event" RENAME TO "Event";
CREATE UNIQUE INDEX "Event_eventCode_key" ON "Event"("eventCode");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
