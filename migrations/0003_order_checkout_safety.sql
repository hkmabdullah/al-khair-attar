-- Order checkout safety for Preview.
-- Uses order_items triggers so stock reservation and order inserts are atomic in D1.batch.
ALTER TABLE orders ADD COLUMN idempotency_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_idempotency_key
  ON orders(idempotency_key) WHERE idempotency_key IS NOT NULL;

ALTER TABLE order_items ADD COLUMN stock_released INTEGER NOT NULL DEFAULT 0
  CHECK(stock_released IN (0,1));

CREATE TRIGGER IF NOT EXISTS reserve_variant_stock_before_order_item
BEFORE INSERT ON order_items
WHEN NEW.variant_id IS NOT NULL
BEGIN
  SELECT CASE
    WHEN NOT EXISTS (
      SELECT 1 FROM product_variants
      WHERE id=NEW.variant_id AND is_active=1 AND stock_quantity>=NEW.quantity
    )
    THEN RAISE(ABORT,'INSUFFICIENT_STOCK')
  END;
  UPDATE product_variants
    SET stock_quantity=stock_quantity-NEW.quantity,
        updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE id=NEW.variant_id;
END;

CREATE TRIGGER IF NOT EXISTS restore_variant_stock_after_order_item_delete
AFTER DELETE ON order_items
WHEN OLD.variant_id IS NOT NULL AND OLD.stock_released=0
BEGIN
  UPDATE product_variants
    SET stock_quantity=stock_quantity+OLD.quantity,
        updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE id=OLD.variant_id;
END;

CREATE TRIGGER IF NOT EXISTS release_order_stock_when_cancelled
AFTER UPDATE OF order_status ON orders
WHEN OLD.order_status NOT IN ('cancelled','returned')
 AND NEW.order_status IN ('cancelled','returned')
BEGIN
  UPDATE product_variants
    SET stock_quantity=stock_quantity+(
      SELECT COALESCE(SUM(oi.quantity),0)
      FROM order_items oi
      WHERE oi.order_id=NEW.id AND oi.variant_id=product_variants.id
        AND oi.stock_released=0
    ),
    updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
  WHERE id IN (
    SELECT variant_id FROM order_items
    WHERE order_id=NEW.id AND variant_id IS NOT NULL AND stock_released=0
  );
  UPDATE order_items SET stock_released=1
    WHERE order_id=NEW.id AND stock_released=0;
END;
