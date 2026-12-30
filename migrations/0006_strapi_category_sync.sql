-- Complete CMS category mapping for the existing D1 store catalogue.
-- Additive only: existing products, variants, prices and orders stay intact.
ALTER TABLE products ADD COLUMN category_slug TEXT;
ALTER TABLE categories ADD COLUMN strapi_document_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_categories_strapi_document_id
  ON categories(strapi_document_id)
  WHERE strapi_document_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_products_category_slug ON products(category_slug);
