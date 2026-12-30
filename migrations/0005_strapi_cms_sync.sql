-- Stable Strapi document mapping to the existing D1 product rows.
-- Additive only: existing product, variant, order and review data is preserved.
ALTER TABLE products ADD COLUMN strapi_document_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_strapi_document_id
  ON products(strapi_document_id)
  WHERE strapi_document_id IS NOT NULL;
