const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');
const db = require('../config/database');

const schema = buildSchema(\
  type Product {
    id: ID!
    sku: String!
    name: String!
    selling_price: String
    material: String
    color: String
    total_stock: Int
  }
  
  type Order {
    id: ID!
    order_number: String!
    total: String
    status: String
    payment_status: String
  }
  
  type Query {
    products(search: String, limit: Int): [Product]
    orders(limit: Int): [Order]
  }
\);

const root = {
  products: async ({ search, limit }) => {
    let query = db('products').where('is_active', true).limit(limit || 20);
    if (search) query = query.where('name', 'ilike', '%' + search + '%');
    return query;
  },
  orders: async ({ limit }) => {
    return db('orders').orderBy('created_at', 'desc').limit(limit || 10);
  },
};

module.exports = createHandler({ schema, rootValue: root });
