const express = require('express');
const router = express.Router();
const products = require('../data/products');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Convert a product object to a rich natural-language string for embedding.
 * The richer and more domain-specific this text is, the better the semantic match.
 */
function productToText(p) {
  const uvText = p.uvProtection ? 'UV protected, UV blocking' : '';
  const energyText = p.energyEfficient ? 'energy efficient, thermal insulation, Low-E' : '';
  const windText = p.windRating && p.windRating !== 'N/A'
    ? `wind resistance: ${p.windRating}, suitable for high wind areas`
    : '';
  const priceText = p.pricePerSqm
    ? `priced at Rs ${p.pricePerSqm} per square meter`
    : p.pricePerUnit
    ? `priced at Rs ${p.pricePerUnit} per unit`
    : '';

  return [
    `Product: ${p.name}.`,
    `Category: ${p.category}.`,
    `Thickness: ${p.thickness}.`,
    `Color or tint: ${p.color}.`,
    `Coating: ${p.coating || 'none'}.`,
    `Edge finish: ${p.edgeFinish}.`,
    `Size: ${p.size}.`,
    `Certification: ${p.certification}.`,
    `Supplier: ${p.supplier}.`,
    priceText && `${priceText}.`,
    uvText && `${uvText}.`,
    energyText && `${energyText}.`,
    windText && `${windText}.`,
    `Applications and use cases: ${p.tags.join(', ')}.`,
    `Description: ${p.description}`,
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * Compute cosine similarity between two numeric vectors.
 * Returns a value between -1 and 1 (higher = more similar).
 */
function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Map cosine similarity (typically 0.5–1.0 for related text) to a 0–100 match score.
 * We use a calibrated range: similarity < 0.55 → ~0%, similarity > 0.88 → ~97%
 */
function similarityToScore(sim) {
  const MIN_SIM = 0.50;
  const MAX_SIM = 0.88;
  const clamped = Math.max(MIN_SIM, Math.min(MAX_SIM, sim));
  const score = ((clamped - MIN_SIM) / (MAX_SIM - MIN_SIM)) * 97;
  return Math.round(score);
}

// ── Embedding Cache ──────────────────────────────────────────────────────────

let productEmbeddingsCache = null; // { id, embedding }[]
let embeddingModel = null;

/**
 * Lazily initialize the embedding model and pre-compute all product embeddings.
 * Called once on first request; subsequent calls use the cache.
 */
async function getProductEmbeddings(genAI) {
  if (productEmbeddingsCache) return productEmbeddingsCache;

  if (!embeddingModel) {
    embeddingModel = genAI.getGenerativeModel({ model: 'text-embedding-004' });
  }

  console.log('⚙️  Pre-computing product embeddings...');

  const embeddings = await Promise.all(
    products.map(async (p) => {
      const text = productToText(p);
      const result = await embeddingModel.embedContent(text);
      return { id: p.id, embedding: result.embedding.values };
    })
  );

  productEmbeddingsCache = embeddings;
  console.log(`✅ Cached embeddings for ${embeddings.length} products.`);
  return productEmbeddingsCache;
}

// ── Explanation Generator ─────────────────────────────────────────────────────

/**
 * Use Gemini to generate concise, specific explanations for the top matched products.
 */
async function generateExplanations(genAI, query, topProducts) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const productSummaries = topProducts.map((p) =>
    `[${p.id}] ${p.name} | ${p.category} | ${p.thickness} | ${p.color} | Edge: ${p.edgeFinish} | UV: ${p.uvProtection} | Wind: ${p.windRating} | Price: Rs${p.pricePerSqm || p.pricePerUnit}/sqm | Tags: ${p.tags.join(', ')}`
  ).join('\n');

  const prompt = `You are an expert glass industry assistant for AmalGus marketplace.

A buyer searched: "${query}"

These products were matched by semantic similarity (embeddings). For each, write a clear 1–2 sentence explanation of WHY it matches the buyer's specific requirement. Be concrete — mention the product's relevant specs (thickness, application suitability, UV protection, wind rating, edge finish, etc.) in context of the query.

Products:
${productSummaries}

Respond ONLY with valid JSON:
{
  "explanations": [
    { "id": <product_id>, "explanation": "<1-2 sentences>" },
    ...
  ]
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return {};

  const parsed = JSON.parse(jsonMatch[0]);
  return Object.fromEntries(parsed.explanations.map(e => [e.id, e.explanation]));
}

// ── Fallback Explanation (no AI key) ─────────────────────────────────────────

function generateFallbackExplanation(product, query) {
  const q = query.toLowerCase();
  const reasons = [];

  if (q.includes(product.category.toLowerCase()) || product.tags.some(t => q.includes(t.toLowerCase()))) {
    reasons.push(`matches your requirement for ${product.category}`);
  }
  if (q.includes('polish') && product.edgeFinish?.toLowerCase().includes('polish')) {
    reasons.push('has polished edges as requested');
  }
  if ((q.includes('uv')) && product.uvProtection) {
    reasons.push('provides UV protection');
  }
  if ((q.includes('energy') || q.includes('thermal') || q.includes('insulated')) && product.energyEfficient) {
    reasons.push('is energy-efficient with thermal insulation');
  }
  if ((q.includes('budget') || q.includes('cheap') || q.includes('economical')) && product.pricePerSqm < 1000) {
    reasons.push('is a cost-effective, budget-friendly option');
  }
  if (q.includes('wind') && (product.windRating === 'High' || product.windRating === 'Very High')) {
    reasons.push(`rated for ${product.windRating} wind resistance`);
  }
  if (q.includes('safety') && (product.category === 'Laminated Glass' || product.category === 'Tempered Glass')) {
    reasons.push('is a certified safety glass product');
  }
  if ((q.includes('sound') || q.includes('acoustic') || q.includes('noise')) && product.tags.includes('acoustic')) {
    reasons.push('offers acoustic / sound insulation properties');
  }
  const thickMatch = q.match(/(\d+)\s*mm/);
  if (thickMatch && Math.abs(product.thicknessValue - parseInt(thickMatch[1])) <= 2) {
    reasons.push(`thickness (${product.thickness}) closely matches your specification`);
  }

  if (reasons.length === 0) {
    reasons.push(`is a semantically relevant ${product.category} product from ${product.supplier}`);
  }

  return `This product ${reasons.join(', ')}. Supplied by ${product.supplier} at ₹${product.pricePerSqm || product.pricePerUnit}/sqm.`;
}

// ── Fallback Keyword Scorer ───────────────────────────────────────────────────

function fallbackMatch(query, filters) {
  const q = query.toLowerCase();
  const keywords = q.split(/\s+/);

  const scored = products
    .filter((p) => applyFilters(p, filters))
    .map((p) => {
      const searchText = [
        p.name, p.category, p.description, p.color, p.coating,
        p.edgeFinish, p.thickness, ...p.tags,
      ].join(' ').toLowerCase();

      let score = 0;

      const categoryWords = p.category.toLowerCase().split(/\s+/);
      if (categoryWords.some(w => q.includes(w))) score += 25;

      const thickMatch = q.match(/(\d+)\s*mm/);
      const rangeMatch = q.match(/(\d+)[-–to]+(\d+)\s*mm/i);
      if (rangeMatch) {
        const lo = parseInt(rangeMatch[1]), hi = parseInt(rangeMatch[2]);
        if (p.thicknessValue >= lo && p.thicknessValue <= hi) score += 20;
        else if (p.thicknessValue >= lo - 1 && p.thicknessValue <= hi + 1) score += 10;
      } else if (thickMatch) {
        const reqThick = parseInt(thickMatch[1]);
        if (Math.abs(p.thicknessValue - reqThick) <= 0.5) score += 20;
        else if (Math.abs(p.thicknessValue - reqThick) <= 2) score += 10;
        else if (Math.abs(p.thicknessValue - reqThick) <= 4) score += 5;
      }

      const matchedTags = p.tags.filter(tag => tag.toLowerCase().split(/\s+/).some(w => w.length > 2 && q.includes(w)));
      score += Math.min(25, matchedTags.length * 5);

      if (p.uvProtection && q.includes('uv')) score += 8;
      if (p.energyEfficient && (q.includes('energy') || q.includes('thermal') || q.includes('insulated'))) score += 8;
      if ((p.windRating === 'High' || p.windRating === 'Very High') && q.includes('wind')) score += 7;
      if (p.edgeFinish?.toLowerCase().includes('polish') && q.includes('polish')) score += 7;
      if ((q.includes('budget') || q.includes('economical')) && p.pricePerSqm && p.pricePerSqm < 1000) score += 8;
      if (q.includes('safety') && (p.category === 'Laminated Glass' || p.category === 'Tempered Glass')) score += 5;
      if ((q.includes('sound') || q.includes('acoustic')) && p.tags.includes('acoustic')) score += 8;

      const descHits = keywords.filter(kw => kw.length > 3 && searchText.includes(kw));
      score += Math.min(15, descHits.length * 3);
      score = Math.min(Math.round(score), 97);

      return { ...p, score, explanation: generateFallbackExplanation(p, query) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return scored;
}

// ── Filter Helper ─────────────────────────────────────────────────────────────

function applyFilters(p, filters) {
  if (filters.category && filters.category !== 'All' && p.category !== filters.category) return false;
  if (filters.maxPrice && p.pricePerSqm && p.pricePerSqm > filters.maxPrice) return false;
  if (filters.minThickness && p.thicknessValue && p.thicknessValue < filters.minThickness) return false;
  if (filters.maxThickness && p.thicknessValue && p.thicknessValue > filters.maxThickness) return false;
  return true;
}

// ── Main AI Matching (Embeddings + Cosine) ────────────────────────────────────

async function embeddingMatch(genAI, query, filters) {
  // 1. Get or pre-compute product embeddings
  const productEmbeddings = await getProductEmbeddings(genAI);

  // 2. Embed the query
  if (!embeddingModel) {
    embeddingModel = genAI.getGenerativeModel({ model: 'text-embedding-004' });
  }
  const queryResult = await embeddingModel.embedContent(query);
  const queryEmbedding = queryResult.embedding.values;

  // 3. Apply filters and compute cosine similarity for each product
  const scored = products
    .filter((p) => applyFilters(p, filters))
    .map((p) => {
      const cached = productEmbeddings.find(e => e.id === p.id);
      if (!cached) return null;
      const sim = cosineSimilarity(queryEmbedding, cached.embedding);
      const score = similarityToScore(sim);
      return { ...p, score, _sim: sim };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  // 4. Generate per-product explanations using Gemini
  let explanations = {};
  try {
    explanations = await generateExplanations(genAI, query, scored);
  } catch (e) {
    console.warn('Explanation generation failed, using fallback explanations:', e.message);
  }

  return scored.map((p) => ({
    ...p,
    explanation: explanations[p.id] || generateFallbackExplanation(p, query),
  }));
}

// ── Routes ─────────────────────────────────────────────────────────────────────

// POST /api/match
router.post('/', async (req, res) => {
  try {
    const { query, filters = {} } = req.body;

    if (!query || query.trim().length < 5) {
      return res.status(400).json({ error: 'Please provide a valid query (min 5 characters).' });
    }

    let results;
    let method = 'embedding';

    const apiKey = process.env.GEMINI_API_KEY;
    const hasValidKey = apiKey && apiKey !== 'your_gemini_api_key_here' && apiKey.length > 20;

    if (hasValidKey) {
      const genAI = new GoogleGenerativeAI(apiKey);
      try {
        results = await embeddingMatch(genAI, query.trim(), filters);
        method = 'embedding';
      } catch (aiErr) {
        console.warn('Embedding match failed, falling back to keyword matching:', aiErr.message);
        results = fallbackMatch(query, filters);
        method = 'fallback';
      }
    } else {
      results = fallbackMatch(query, filters);
      method = 'fallback';
    }

    res.json({ results, method, total: results.length });
  } catch (err) {
    console.error('Match error:', err);
    res.status(500).json({ error: 'Matching failed. Please try again.' });
  }
});

// GET /api/match/products
router.get('/products', (req, res) => {
  res.json(products);
});

module.exports = router;
