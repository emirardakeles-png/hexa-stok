# HEXA Stok

Mobilya ürünleri için Türkçe stok takip paneli. Node.js, Express ve MongoDB ile ürün ekleyebilir, listeleyebilir, güncelleyebilir ve silebilirsiniz. Arayüz ürün adı veya kategoriyle arama yapar. Stok özeti 1–5 adet kalan ürünleri ve tükenen ürünleri ayrı gösterir.

![Örnek ürünlerle HEXA Stok paneli](ekran-goruntusu.png)

## Kurulum

Node.js 22 veya üzeri ve çalışan bir MongoDB Community Server ya da MongoDB Atlas bağlantısı gerekir.

1. Proje klasöründe `npm ci` çalıştırın.
2. `.env.example` dosyasını `.env` adıyla kopyalayın. PowerShell komutu:

   ```powershell
   Copy-Item .env.example .env
   ```

3. MongoDB yerelde çalışıyorsa örnek ayarları kullanın. Atlas kullanıyorsanız `MONGODB_URI` değerini kendi bağlantı dizesiyle değiştirin.
4. `npm start` çalıştırın ve [http://127.0.0.1:3000](http://127.0.0.1:3000) adresini açın.

## API

| Yöntem | Adres | İşlem |
| --- | --- | --- |
| GET | /api/products | Listele |
| POST | /api/products | Ekle |
| PUT | /api/products/:id | Güncelle |
| DELETE | /api/products/:id | Sil |

POST ve PUT için örnek JSON:

```json
{"name":"Mutfak dolabı","category":"Mutfak","quantity":12,"price":8990}
```

Sunumda bir mutfak dolabı ekleyin, adedini 12’den 4’e indirerek azalan stok kartını gösterin, sayfayı yenileyerek verinin saklandığını doğrulayın ve silme penceresinden ürünü kaldırın.

## GitHub’a yükleme

Kendi hesabınızda boş bir `hexa-stok` deposu oluşturun. Proje klasöründe aşağıdaki komutları çalıştırın. Depo adresini kendi adresinizle değiştirin.

```bash
git init -b main
git add .
git commit -m "HEXA Stok CRUD uygulamasını ekle"
git remote add origin https://github.com/KULLANICI-ADIN/hexa-stok.git
git push -u origin main
```

`.gitignore` dosyası bağlantı bilgilerini içeren `.env` dosyasını ve `node_modules` klasörünü dışarıda tutar. Ödev tesliminde GitHub depo adresini paylaşabilirsiniz.

## Kaynaklar

- [Node.js Learn](https://nodejs.org/learn)
- [W3Schools Node.js MongoDB](https://www.w3schools.com/nodejs/nodejs_mongodb.asp)
- [MongoDB Node.js sürücüsü](https://www.mongodb.com/docs/drivers/node/current/)
