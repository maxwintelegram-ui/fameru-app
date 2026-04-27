// Инициализация Telegram API
const tg = window.Telegram.WebApp;
tg.expand(); // Разворачиваем приложение на весь экран

// Устанавливаем атрибут темы для CSS
document.documentElement.setAttribute('data-theme', tg.colorScheme);

let currentServiceId = null;
let currentRate = 0;

function openOrderModal(id, name, rate) {
    // Вибрация при открытии
    tg.HapticFeedback.impactOccurred('medium');
    
    currentServiceId = id;
    currentRate = rate;
    
    document.getElementById('modalTitle').innerText = name;
    document.getElementById('orderQty').value = '';
    document.getElementById('orderLink').value = '';
    document.getElementById('totalPriceDisplay').innerText = '0.00 $';
    
    const overlay = document.getElementById('modalOverlay');
    overlay.style.display = 'flex';
    // Небольшая задержка для плавной анимации появления
    setTimeout(() => overlay.classList.add('active'), 10);
}

function closeModal() {
    tg.HapticFeedback.notificationOccurred('warning');
    const overlay = document.getElementById('modalOverlay');
    overlay.classList.remove('active');
    setTimeout(() => overlay.style.display = 'none', 300);
}

function calculatePrice() {
    const qty = parseInt(document.getElementById('orderQty').value) || 0;
    const total = (currentRate / 1000) * qty;
    document.getElementById('totalPriceDisplay').innerText = `${total.toFixed(2)} $`;
    
    if (qty > 0) {
        tg.HapticFeedback.selectionChanged();
    }
}

function submitOrder() {
    const link = document.getElementById('orderLink').value.trim();
    const qty = parseInt(document.getElementById('orderQty').value);

    if (!link || !qty || qty <= 0) {
        tg.HapticFeedback.notificationOccurred('error');
        tg.showAlert("Пожалуйста, заполните ссылку и корректное количество.");
        return;
    }

    tg.HapticFeedback.notificationOccurred('success');

    // Формируем данные для отправки в бота
    const orderData = {
        action: "new_order",
        service_id: currentServiceId,
        link: link,
        qty: qty
    };

    // Отправляем данные боту (Python их поймает) и закрываем окно
    tg.sendData(JSON.stringify(orderData));
    tg.close();
}