import type { Schema, Struct } from '@strapi/strapi';

export interface OrderOrderItem extends Struct.ComponentSchema {
  collectionName: 'components_order_order_items';
  info: {
    displayName: 'orderItem';
  };
  attributes: {
    product_id: Schema.Attribute.String;
    product_name: Schema.Attribute.String;
    quantity: Schema.Attribute.Integer;
    subtotal: Schema.Attribute.Decimal;
    unit_price: Schema.Attribute.Decimal;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'order.order-item': OrderOrderItem;
    }
  }
}
