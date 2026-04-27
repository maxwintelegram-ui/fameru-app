// Инициализация Telegram WebApp API
const tg = window.Telegram.WebApp;

// Разворачиваем на максимум и сообщаем, что приложение готово
tg.expand();
tg.ready();

// Применяем тему Telegram (темная/светлая)
document.documentElement.setAttribute('data-theme', tg.colorScheme);

let currentServiceId = null;
let currentRate = 0;

/**
 * Открытие модального окна заказа
 */
function openOrderModal(id, name, rate) {
    // Вибрация средней мощности для подтверждения нажатия
    tg.HapticFeedback.impactOccurred('medium');
    
    currentServiceId = id;
    currentRate = rate;
    
    // Сброс полей перед открытием
    document.getElementById('modalTitle').innerText = name;
    document.getElementById('orderQty').value = '';
    document.getElementById('orderLink').value = '';
    document.getElementById('totalPriceDisplay').innerText = '0.00 $';
    
    const overlay = document.getElementById('modalOverlay');
    overlay.style.display = 'flex';
    
    // Плавное выезжание снизу
    setTimeout(() => {
        overlay.classList.add('active');
    }, 10);
}

/**
 * Закрытие модального окна
 */
function closeModal() {
    tg.HapticFeedback.impactOccurred('light');
    const overlay = document.getElementById('modalOverlay');
    overlay.classList.remove('active');
    
    // Ждем окончания анимации CSS (0.4s) перед тем как скрыть блок совсем
    setTimeout(() => {
        overlay.style.display = 'none';
    }, 400);
}

/**
 * Динамический расчет цены при вводе количества
 */
function calculatePrice() {
    const qtyInput = document.getElementById('orderQty').value;
    const qty = parseInt(qtyInput) || 0;
    
    const total = (currentRate / 1000) * qty;
    
    // Округляем до 2 знаков для красоты
    document.getElementById('totalPriceDisplay').innerText = `${total.toFixed(2)} $`;
    
    // Легкая вибрация при изменении числа (эффект «щелчка»)
    if (qty > 0) {
        tg.HapticFeedback.selectionChanged();
    }
}

/**
 * Отправка заказа в Python бот
 */
function submitOrder() {
    const link = document.getElementById('orderLink').value.trim();
    const qty = parseInt(document.getElementById('orderQty').value);

    // Валидация
    if (!link || !qty || qty <= 0) {
        tg.HapticFeedback.notificationOccurred('error');
        tg.showAlert("⚠️ Пожалуйста, укажите ссылку и количество.");
        return;
    }

    // Финальная вибрация успеха
    tg.HapticFeedback.notificationOccurred('success');

    const orderData = {
        action: "new_order",
        service_id: currentServiceId,
        link: link,
        qty: qty
    };

    // Передаем данные в Python (обработчик @bot.message_handler(content_types=['web_app_data']))
    tg.sendData(JSON.stringify(orderData));
    
    // Закрываем Mini App
    tg.close();
}