-- Additive mapping from Strapi document IDs to existing D1 catalogue records.
-- Does not drop, recreate or modify existing order/product data.
ALTER TABLE products ADD COLUMN strapi_document_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_strapi_document_id
  ON products(strapi_document_id)
  WHERE strapi_document_id IS NOT NULL;
