import { pool } from "../config/database.js";

export const findPlaces = async ({ region, category, search }) => {
  let query = `
    SELECT 
      p.*,
      r.name as region,
      c.name as category,
      COALESCE(AVG(rev.rating),0)::numeric(2,1) as avg_rating,
      COUNT(rev.id) as total_reviews
    FROM places p
    JOIN regions r ON p.region_id = r.id
    JOIN categories c ON p.category_id = c.id
    LEFT JOIN reviews rev ON p.id = rev.place_id
    WHERE 1=1
  `;

  const values = [];
  let count = 1;

  if (region) {
    query += ` AND r.name = $${count++}`;
    values.push(region);
  }

  if (category) {
    query += ` AND c.name = $${count++}`;
    values.push(category);
  }

  if (search) {
    query += ` AND p.name ILIKE $${count++}`;
    values.push(`%${search}%`);
  }

  query += `
    GROUP BY p.id, r.name, c.name
    ORDER BY avg_rating DESC
  `;

  const result = await pool.query(query, values);
  return result.rows;
};

export const findPlaceById = async (id) => {
  const result = await pool.query(
    `SELECT * FROM places WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};