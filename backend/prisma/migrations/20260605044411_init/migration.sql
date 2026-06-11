-- CreateTable
CREATE TABLE "Generation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roomType" TEXT NOT NULL,
    "colourPreference" TEXT NOT NULL,
    "budget" REAL NOT NULL,
    "primaryContext" TEXT NOT NULL,
    "requirements" TEXT NOT NULL,
    "constraints" TEXT NOT NULL,
    "aiResponse" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL DEFAULT 'v1.0',
    "responseTimeMs" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Feedback" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "generationId" TEXT NOT NULL,
    "thumbs" TEXT,
    "rating" INTEGER,
    "comment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Feedback_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "Generation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Template" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "roomType" TEXT NOT NULL,
    "colourPreference" TEXT NOT NULL,
    "budget" REAL NOT NULL,
    "primaryContext" TEXT NOT NULL,
    "requirements" TEXT NOT NULL,
    "constraints" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
