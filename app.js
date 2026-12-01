async function loadItems() {
  const res = await fetch('/api/items');
  const items = await res.json();
  const box = document.getElementById('catalog');
  box.innerHTML = '';

  items.forEach(item => {
    const imgHtml = item.img ? `<img src="${item.img}" alt="${item.name}">` : '';
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      ${imgHtml}
      <h3>${item.name}</h3>
      <p>Базовая цена: <b>${item.price_per_m} ₽ / метр</b></p>
      <div class="calc-box">
        Длина (м): <input type="number" id="len_${item.id}" value="2" min="0.5" step="0.5" style="width:60px;" onchange="calc(${item.id}, ${item.price_per_m})">
        Материал:
        <select id="mat_${item.id}" onchange="calc(${item.id}, ${item.price_per_m})">
          <option value="1">ЛДСП (стандарт)</option>
          <option value="1.3">МДФ (+30%)</option>
          <option value="1.8">Массив дуба (+80%)</option>
        </select>
        <p>Итого: <b id="total_${item.id}">${item.price_per_m * 2}</b> ₽</p>
      </div>
      <button class="del" onclick="delItem(${item.id})">Удалить</button>
    `;
    box.appendChild(card);
  });
}

function calc(id, basePrice) {
  const len = parseFloat(document.getElementById(`len_${id}`).value) || 1;
  const mult = parseFloat(document.getElementById(`mat_${id}`).value) || 1;
  const total = Math.round(basePrice * len * mult);
  document.getElementById(`total_${id}`).innerText = total;
}

function addItem() {
  const password = document.getElementById('adminPass').value;
  const name = document.getElementById('itemName').value;
  const price_per_m = document.getElementById('itemPrice').value;
  const fileInput = document.getElementById('itemImg');

  if (!name || !price_per_m) return alert('Заполните название и цену!');

  const sendData = async (img_data) => {
    const res = await fetch('/api/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, name, price_per_m, img_data })
    });
    if (res.status === 403) return alert('Неверный пароль!');
    document.getElementById('itemName').value = '';
    document.getElementById('itemPrice').value = '';
    fileInput.value = '';
    loadItems();
  };

  if (fileInput.files.length > 0) {
    const reader = new FileReader();
    reader.onload = () => sendData(reader.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    sendData('');
  }
}

async function delItem(id) {
  const password = document.getElementById('adminPass').value;
  if (!password) return alert('Сначала введите пароль в поле админки внизу!');
  const res = await fetch('/api/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password, id })
  });
  if (res.status === 403) return alert('Неверный пароль!');
  loadItems();
}

loadItems();
