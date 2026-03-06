import { pool } from "../config/database.js";

export const findTrendingPlaces = async (limit = 4) => {

  const query = `
  SELECT 
      p.id,
      p.name,
      p.description,
      r.name as region,
      c.name as category,
      COALESCE(AVG(rev.rating),0)::numeric(2,1) as avg_rating,
      COUNT(DISTINCT rev.id) as total_reviews,
      ARRAY_AGG(DISTINCT pi.image_url) as images
  FROM places p
  JOIN regions r ON p.region_id = r.id
  JOIN categories c ON p.category_id = c.id
  LEFT JOIN reviews rev ON rev.place_id = p.id
  LEFT JOIN place_images pi ON pi.place_id = p.id
  GROUP BY p.id, r.name, c.name
  ORDER BY avg_rating DESC, total_reviews DESC
  LIMIT $1
  `;

  const result = await pool.query(query, [limit]);

  return result.rows;
};


export const findPlaces = async ({ search, category, page = 1, limit = 8 }) => {

    const offset = (page - 1) * limit;

    const values = [];
    let count = 1;

    let filter = "WHERE 1=1";

    if (search) {
        filter += ` AND p.name ILIKE $${count++}`;
        values.push(`%${search}%`);
    }

    if (category) {
        filter += ` AND c.name = $${count++}`;
        values.push(category);
    }

    const query = `
    SELECT 
        p.id,
        p.name,
        p.description,
        r.name as region,
        c.name as category,
        COALESCE(AVG(rev.rating),0)::numeric(2,1) as avg_rating,
        COUNT(DISTINCT rev.id) as total_reviews,
        ARRAY_AGG(DISTINCT pi.image_url) as images
    FROM places p
    JOIN regions r ON p.region_id = r.id
    JOIN categories c ON p.category_id = c.id
    LEFT JOIN reviews rev ON rev.place_id = p.id
    LEFT JOIN place_images pi ON pi.place_id = p.id
    ${filter}
    GROUP BY p.id, r.name, c.name
    ORDER BY avg_rating DESC
    LIMIT $${count++}
    OFFSET $${count}
    `;

    values.push(limit, offset);

    const data = await pool.query(query, values);

    const totalQuery = `
    SELECT COUNT(1) 
    FROM places p
    JOIN categories c ON p.category_id = c.id
    ${filter}
    `;

    const total = await pool.query(totalQuery, values.slice(0, count - 2));

    return {
        data: data.rows,
        total: Number(total.rows[0].count),
        page: Number(page),
        totalPages: Math.ceil(total.rows[0].count / limit),
    };
};

export const findPlaceById = async (id) => {
  const query = `
    SELECT 
      p.*,
      r.name as region,
      c.name as category,
      COALESCE(AVG(rev.rating),0)::numeric(2,1) as avg_rating,
      COUNT(DISTINCT rev.id) as total_reviews,
      ARRAY_AGG(DISTINCT pi.image_url) as images,
      JSON_AGG(
        DISTINCT jsonb_build_object(
          'comment', rev.comment,
          'rating', rev.rating
        )
      ) FILTER (WHERE rev.id IS NOT NULL) as reviews
    FROM places p
    JOIN regions r ON p.region_id = r.id
    JOIN categories c ON p.category_id = c.id
    LEFT JOIN reviews rev ON rev.place_id = p.id
    LEFT JOIN place_images pi ON pi.place_id = p.id
    WHERE p.id = $1
    GROUP BY p.id, r.name, c.name
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};