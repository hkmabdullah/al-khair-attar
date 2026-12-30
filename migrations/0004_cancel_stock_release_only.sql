-- Restore inventory only when a pre-dispatch order is cancelled.
-- A returned shipment must be inspected and restocked manually by the team.
DROP TRIGGER IF EXISTS release_order_stock_when_cancelled;

CREATE TRIGGER release_order_stock_when_cancelled
AFTER UPDATE OF order_status ON orders
WHEN OLD.order_status IN ('new','confirmed','processing')
 AND NEW.order_status='cancelled'
BEGIN
  UPDATE product_variants
    SET stock_quantity=stock_quantity+(
      SELECT COALESCE(SUM(oi.quantity),0)
      FROM order_items oi
      WHERE oi.order_id=NEW.id
        AND oi.variant_id=product_variants.id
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
