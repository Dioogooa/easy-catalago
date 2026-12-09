BEGIN;
CREATE OR REPLACE FUNCTION protect_store() RETURNS trigger LANGUAGE plpgsql AS $$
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
      OR ((TG_OP='INSERT' OR OLD.publication IS DISTINCT FROM NEW.publication)
        AND NOT EXISTS(SELECT FROM products WHERE "storeId"=NEW.id AND status='ACTIVE' AND "imageKey" IS NOT NULL)) THEN
      RAISE EXCEPTION 'Requisitos de publicação pendentes';
    END IF;
    NEW."firstPublishedAt" := coalesce(OLD."firstPublishedAt", now());
  END IF;
  RETURN NEW;
END $$;
COMMIT;
