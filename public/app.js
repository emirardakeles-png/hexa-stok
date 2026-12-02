const byId = id => document.getElementById(id);
const editor = byId('editor');
const deletion = byId('deletion');
const productForm = byId('product-form');
const search = byId('search');
const status = byId('status');
const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
let products = [];
let selectedId = null;

async function request(path = '', options = {}) {
  const response = await fetch('/api/products' + path, options);
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'İşlem tamamlanamadı.');
  return data;
}

function makeCell(row, value) {
  const cell = row.insertCell();
  cell.textContent = value;
  return cell;
}

function addRowButton(cell, label, name, action) {
  const button = document.createElement('button');
  button.textContent = label;
  button.setAttribute('aria-label', name + ' — ' + label);
  button.addEventListener('click', action);
  cell.append(button);
}

function render() {
  const query = search.value.trim().toLocaleLowerCase('tr');
  const filtered = products.filter(({ name, category }) =>
    [name, category].some(value => value.toLocaleLowerCase('tr').includes(query)));
  byId('total').textContent = products.length;
  byId('low').textContent = products.filter(p => p.quantity > 0 && p.quantity <= 5).length;
  byId('empty').textContent = products.filter(p => p.quantity === 0).length;
  byId('count').textContent = filtered.length;

  const rows = byId('rows');
  rows.replaceChildren();
  for (const product of filtered) {
    const row = rows.insertRow();
    makeCell(row, product.name);
    makeCell(row, product.category);
    const badge = document.createElement('span');
    badge.className = 'badge';
    if (product.quantity === 0) badge.classList.add('empty');
    else if (product.quantity <= 5) badge.classList.add('low');
    badge.textContent = product.quantity + ' adet';
    row.insertCell().append(badge);
    makeCell(row, currency.format(product.price));
    const actions = row.insertCell();
    addRowButton(actions, 'Düzenle', product.name, () => openEditor(product));
    addRowButton(actions, 'Sil', product.name, () => {
      selectedId = product._id;
      byId('delete-message').textContent = '“' + product.name + '” stok listesinden silinsin mi?';
      byId('delete-error').textContent = '';
      deletion.showModal();
    });
  }

  byId('state').hidden = filtered.length > 0;
  byId('state').textContent = query ? 'Aramanıza uygun ürün bulunamadı.' : 'Henüz ürün yok. İlk ürününüzü ekleyin.';
}

async function load() {
  byId('retry').hidden = true;
  byId('state').textContent = 'Ürünler yükleniyor…';
  try {
    products = await request();
    render();
    search.disabled = false;
    byId('add').disabled = false;
  } catch {
    byId('state').textContent = 'Ürünler yüklenemedi. Sunucu bağlantısını kontrol edin.';
    byId('retry').hidden = false;
  }
}

function openEditor(product) {
  productForm.reset();
  selectedId = product?._id || null;
  byId('editor-title').textContent = product ? 'Ürünü düzenle' : 'Ürün ekle';
  byId('editor-error').textContent = '';
  if (product) {
    for (const field of ['name', 'category', 'quantity', 'price']) {
      productForm.elements.namedItem(field).value = product[field];
    }
  }
  editor.showModal();
}

function handleSubmit(form, dialog, errorElement, action) {
  const buttons = [...form.querySelectorAll('button')];
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.dataset.saving) return;
    form.dataset.saving = 'true';
    buttons.forEach(button => { button.disabled = true; });
    errorElement.textContent = '';
    try {
      const message = await action(new FormData(form));
      dialog.close();
      render();
      byId('add').focus();
      status.textContent = message;
    } catch (error) {
      errorElement.textContent = error.message;
    } finally {
      delete form.dataset.saving;
      buttons.forEach(button => { button.disabled = false; });
    }
  });
  dialog.addEventListener('cancel', event => {
    if (form.dataset.saving) event.preventDefault();
  });
  form.querySelector('[data-close]').addEventListener('click', () => dialog.close());
}

handleSubmit(productForm, editor, byId('editor-error'), async data => {
  const id = selectedId;
  const saved = await request(id ? '/' + id : '', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: data.get('name'),
      category: data.get('category'),
      quantity: Number(data.get('quantity')),
      price: Number(data.get('price'))
    })
  });
  if (id) products = products.map(product => product._id === id ? saved : product);
  else products.unshift(saved);
  search.value = '';
  return id ? 'Ürün güncellendi.' : 'Ürün eklendi.';
});

handleSubmit(byId('delete-form'), deletion, byId('delete-error'), async () => {
  const id = selectedId;
  await request('/' + id, { method: 'DELETE' });
  products = products.filter(product => product._id !== id);
  return 'Ürün silindi.';
});

search.disabled = true;
search.addEventListener('input', render);
byId('add').addEventListener('click', () => openEditor());
byId('retry').addEventListener('click', load);
load();
