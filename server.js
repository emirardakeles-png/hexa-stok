const express = require('express');
const path = require('node:path');
const { MongoClient, ObjectId } = require('mongodb');

const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', {
  serverSelectionTimeoutMS: 5000
});
const products = client.db(process.env.MONGODB_DB || 'hexa_stok').collection('products');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function validate(body = {}) {
  const { name, category, quantity, price } = body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 80 ||
      typeof category !== 'string' || !category.trim() || category.trim().length > 40 ||
      !Number.isInteger(quantity) || quantity < 0 || quantity > 1000000 ||
      typeof price !== 'number' || !Number.isFinite(price) || price < 0 || price > 100000000 ||
      Math.abs(price * 100 - Math.round(price * 100)) > 0.00001) {
    return null;
  }
  return { name: name.trim(), category: category.trim(), quantity, price };
}

app.param('id', (req, res, next, id) => {
  if (!/^[0-9a-f]{24}$/i.test(id)) return res.status(400).json({ error: 'Ürün kimliği geçersiz.' });
  req.productId = new ObjectId(id);
  next();
});

app.get('/api/products', async (req, res) => {
  res.json(await products.find().sort({ _id: -1 }).toArray());
});

app.post('/api/products', async (req, res) => {
  const product = validate(req.body);
  if (!product) return res.status(400).json({ error: 'Ürün bilgilerini ve fiyatın ondalık basamaklarını kontrol edin.' });
  const { insertedId } = await products.insertOne(product);
  res.status(201).json({ ...product, _id: insertedId });
});

app.put('/api/products/:id', async (req, res) => {
  const product = validate(req.body);
  if (!product) return res.status(400).json({ error: 'Ürün bilgilerini ve fiyatın ondalık basamaklarını kontrol edin.' });
  const { matchedCount } = await products.updateOne({ _id: req.productId }, { $set: product });
  if (!matchedCount) return res.status(404).json({ error: 'Ürün bulunamadı.' });
  res.json({ ...product, _id: req.productId });
});

app.delete('/api/products/:id', async (req, res) => {
  const { deletedCount } = await products.deleteOne({ _id: req.productId });
  if (!deletedCount) return res.status(404).json({ error: 'Ürün bulunamadı.' });
  res.sendStatus(204);
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Adres bulunamadı.' }));
app.use((error, req, res, next) => {
  if (error.status === 400) return res.status(400).json({ error: 'JSON verisi geçersiz.' });
  if (error.status === 413) return res.status(413).json({ error: 'Gönderilen veri çok büyük.' });
  console.error(error.name);
  res.status(500).json({ error: 'Sunucu işlemi tamamlayamadı.' });
});

async function start() {
  await client.connect();
  const server = app.listen(port, '127.0.0.1', () => console.log('HEXA Stok → http://127.0.0.1:' + port));
  server.on('error', async error => {
    console.error('Sunucu başlatılamadı:', error.code);
    process.exitCode = 1;
    await client.close();
  });
  const shutdown = () => server.close(() => client.close());
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch(async () => {
  console.error('MongoDB bağlantısı kurulamadı. MongoDB servisini ve .env ayarını kontrol edin.');
  process.exitCode = 1;
  await client.close();
});
