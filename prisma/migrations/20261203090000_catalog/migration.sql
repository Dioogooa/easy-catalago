BEGIN;
CREATE TYPE "Publication" AS ENUM ('DRAFT','PUBLISHED','SUSPENDED');
CREATE TYPE "CatalogLayout" AS ENUM ('GRID','LIST');
ALTER TABLE users ADD "emailVerified" timestamp(3);
CREATE TABLE private_profiles (
  "userId" text PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  cpf text, cep text, street text, number text, "noNumber" boolean NOT NULL DEFAULT false,
  district text, city text, state text, complement text
);
INSERT INTO private_profiles ("userId") SELECT id FROM users;
ALTER TABLE store_settings ADD layout "CatalogLayout" NOT NULL DEFAULT 'GRID';
INSERT INTO store_settings(id,"storeId","updatedAt")
  SELECT gen_random_uuid()::text,id,now() FROM stores ON CONFLICT ("storeId") DO NOTHING;
-- ACTIVE nunca indicou publicação ou confirmação de e-mail.
ALTER TABLE stores ADD publication "Publication" NOT NULL DEFAULT 'DRAFT',
  ADD "firstPublishedAt" timestamp(3);
UPDATE stores SET publication='SUSPENDED' WHERE status='INACTIVE';
ALTER TABLE stores DROP COLUMN status;
CREATE INDEX stores_publication_idx ON stores(publication);

CREATE SEQUENCE product_ref_seq;
CREATE FUNCTION product_reference() RETURNS text LANGUAGE SQL VOLATILE AS $$
  SELECT 'P' || (1000 + nextval('product_ref_seq'))::text
$$;
ALTER TABLE products ALTER COLUMN name DROP NOT NULL, ALTER COLUMN price DROP NOT NULL,
  ADD reference text NOT NULL DEFAULT product_reference();
CREATE UNIQUE INDEX "products_storeId_reference_key" ON products ("storeId",reference);
UPDATE products SET "imageKey"=NULL WHERE "imageKey" ~ '^[[:space:]]*$';
CREATE FUNCTION protect_product() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='UPDATE' AND (NEW.reference <> OLD.reference OR NEW."storeId" <> OLD."storeId") THEN
    RAISE EXCEPTION 'Identidade de produto imutável';
  END IF;
  IF (TG_OP='INSERT' OR NEW."imageKey" IS DISTINCT FROM OLD."imageKey")
    AND (NEW."imageKey" IS NULL OR NEW."imageKey" ~ '^[[:space:]]*$') THEN
    RAISE EXCEPTION 'Imagem obrigatória';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_product BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION protect_product();

CREATE FUNCTION protect_store() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='UPDATE' AND OLD."firstPublishedAt" IS NOT NULL AND
    (NEW.slug <> OLD.slug OR NEW."firstPublishedAt" IS DISTINCT FROM OLD."firstPublishedAt") THEN
    RAISE EXCEPTION 'Endereço e data de publicação imutáveis';
  END IF;
  IF TG_OP='INSERT' OR NEW.slug <> OLD.slug THEN
    IF NEW.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR length(NEW.slug)>64
      OR NEW.slug IN ('admin','login','cadastro','api','confirmar-email','recuperar-senha','redefinir-senha','exemplo') THEN
      RAISE EXCEPTION 'Endereço inválido';
    END IF;
  END IF;
  IF NEW.publication='PUBLISHED' THEN
    IF NOT EXISTS(SELECT FROM users WHERE id=NEW."ownerId" AND "emailVerified" IS NOT NULL)
      OR NOT EXISTS(SELECT FROM store_settings WHERE "storeId"=NEW.id AND "whatsappNumber" ~ '^[1-9][0-9]{7,14}$')
      OR NOT EXISTS(SELECT FROM products WHERE "storeId"=NEW.id AND status='ACTIVE' AND "imageKey" IS NOT NULL) THEN
      RAISE EXCEPTION 'Requisitos de publicação pendentes';
    END IF;
    NEW."firstPublishedAt" := coalesce(OLD."firstPublishedAt", now());
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_store BEFORE INSERT OR UPDATE ON stores
  FOR EACH ROW EXECUTE FUNCTION protect_store();
COMMIT;
