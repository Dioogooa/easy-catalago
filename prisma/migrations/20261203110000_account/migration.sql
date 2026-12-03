BEGIN;
ALTER TABLE users ADD "sessionVersion" integer NOT NULL DEFAULT 0;
ALTER TABLE private_profiles ADD sealed text;
CREATE TYPE "LinkKind" AS ENUM ('VERIFY','CHANGE','RESET');
CREATE TABLE account_links (
  "userId" text NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE,
  kind "LinkKind" NOT NULL,
  digest text NOT NULL UNIQUE,
  target text NOT NULL,
  "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" timestamp(3) NOT NULL,
  PRIMARY KEY ("userId",kind)
);
CREATE INDEX "account_links_expiresAt_idx" ON account_links ("expiresAt");
COMMIT;
