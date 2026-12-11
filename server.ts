import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { computeAuthoritativeOrderTotals } from './src/lib/commerce';
import type { DeliverySettings, Product } from './src/types/domain';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'genius-it-solutions', timezone: 'Asia/Dhaka' });
  });

  // Authoritative order total & delivery calculation endpoint
  app.post('/api/orders/calculate', (req, res) => {
    try {
      const { items, district, catalog, deliverySettings } = req.body as {
        items?: { productId: string; quantity: number }[];
        district?: string;
        catalog?: Product[];
        deliverySettings?: DeliverySettings;
      };

      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: 'Order items are required.' });
        return;
      }
      if (typeof district !== 'string' || district.trim().length < 2) {
        res.status(400).json({ error: 'Valid district is required.' });
        return;
      }
      if (!Array.isArray(catalog) || catalog.length === 0) {
        res.status(400).json({ error: 'Catalog reference is required.' });
        return;
      }

      const catalogById: Record<string, Product> = {};
      for (const p of catalog) {
        if (p && typeof p.id === 'string') {
          catalogById[p.id] = p;
        }
      }

      const result = computeAuthoritativeOrderTotals(items, catalogById, district, deliverySettings);
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to calculate order.' });
    }
  });

  // SEO Robots.txt
  app.get('/robots.txt', (req, res) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /account',
        'Disallow: /checkout',
        `Sitemap: ${origin}/sitemap.xml`,
      ].join('\n'),
    );
  });

  // SEO Sitemap.xml
  app.get('/sitemap.xml', (req, res) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/about',
      '/products',
      '/categories',
      '/solutions',
      '/services',
      '/projects',
      '/team',
      '/founder-message',
      '/director-message',
      '/contact',
      '/blog',
      '/faq',
      '/track-order',
      '/privacy-policy',
      '/terms',
      '/return-policy',
      '/warranty-policy',
    ];
    const urls = staticPaths
      .map(
        (p) =>
          `<url><loc>${origin}${p}</loc><changefreq>${p === '/' || p === '/products' ? 'daily' : 'weekly'}</changefreq></url>`,
      )
      .join('');
    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GENIUS IT SOLUTIONS server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
