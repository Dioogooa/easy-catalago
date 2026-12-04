BEGIN;
ALTER TABLE products ADD "includeDescription" boolean NOT NULL DEFAULT false;
CREATE TABLE assets (
  key text PRIMARY KEY,
  "storeId" text NOT NULL REFERENCES stores(id) ON DELETE CASCADE ON UPDATE CASCADE,
  body bytea NOT NULL
);
CREATE INDEX "assets_storeId_idx" ON assets ("storeId");
CREATE TABLE reservations (
  reference text PRIMARY KEY DEFAULT product_reference(),
  "storeId" text NOT NULL REFERENCES stores(id) ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "reservations_storeId_idx" ON reservations ("storeId");
COMMIT;
