/*
  Минимальный JavaScript для проекта:
  1. открытие и закрытие модального окна (<dialog>);
  2. проверка форм и вывод понятных сообщений об ошибках;
  3. подстановка выбранного товара в форму заявки.
  Всё остальное в проекте — HTML и CSS.
*/

// ---------- 1. Модальное окно ----------
const orderDialog = document.getElementById('order-dialog');

if (orderDialog) {
  const dialogForm = orderDialog.querySelector('form');

  // Кнопки «Заказать» открывают окно и передают в форму ключ товара.
  document.querySelectorAll('[data-modal-open]').forEach((button) => {
    button.addEventListener('click', () => {
      dialogForm.elements.product.value = button.dataset.product || '';
      orderDialog.showModal();
    });
  });

  // Кнопка «Закрыть».
  orderDialog.querySelectorAll('[data-modal-close]').forEach((button) => {
    button.addEventListener('click', () => orderDialog.close());
  });

  // Клик по затемнённому фону (вне окна) тоже закрывает окно.
  orderDialog.addEventListener('click', (event) => {
    if (event.target !== orderDialog) return;
    const rect = orderDialog.getBoundingClientRect();
    const isOutside =
      event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    if (isOutside) orderDialog.close();
  });

  // При закрытии убираем сообщения об ошибках.
  orderDialog.addEventListener('close', () => clearAllErrors(dialogForm));
}

// ---------- 2. Проверка форм ----------
// Текст ошибки по типу нарушенного ограничения.
function getErrorText(field) {
  const validity = field.validity;
  if (validity.valueMissing) {
    return field.type === 'checkbox' ? 'Необходимо ваше согласие.' : 'Заполните это поле.';
  }
  if (validity.typeMismatch) return 'Введите e-mail в формате example@mail.ru.';
  if (validity.patternMismatch) return 'Введите телефон в формате +7 (900) 000-00-00.';
  if (validity.tooShort) return `Минимум символов: ${field.minLength}.`;
  if (validity.rangeUnderflow) return 'Выберите сегодняшнюю или будущую дату.';
  return field.validationMessage;
}

function clearError(field) {
  field.removeAttribute('aria-invalid');
  const error = document.getElementById(`${field.id}-error`);
  if (error) error.remove();
  // Возвращаем исходную подсказку (если была).
  if (field.dataset.hint) {
    field.setAttribute('aria-describedby', field.dataset.hint);
  } else {
    field.removeAttribute('aria-describedby');
  }
}

function showError(field) {
  clearError(field);
  if (field.dataset.hint === undefined) {
    field.dataset.hint = field.getAttribute('aria-describedby') || '';
  }

  const error = document.createElement('p');
  error.className = 'order-form__error';
  error.id = `${field.id}-error`;
  error.textContent = getErrorText(field);
  field.closest('.order-form__field').append(error);

  field.setAttribute('aria-invalid', 'true');
  // Скринридер читает и подсказку, и текст ошибки.
  field.setAttribute('aria-describedby', `${field.dataset.hint} ${error.id}`.trim());
}

function clearAllErrors(form) {
  Array.from(form.elements).forEach((element) => {
    if (element.willValidate) clearError(element);
  });
}

document.querySelectorAll('.order-form').forEach((form) => {
  // Дата связи — не раньше сегодняшнего дня.
  const dateInput = form.querySelector('input[type="date"]');
  if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);

  form.addEventListener('submit', (event) => {
    // Реальной отправки нет: backend пока не подключён.
    event.preventDefault();
    clearAllErrors(form);

    const invalidFields = Array.from(form.elements).filter(
      (element) => element.willValidate && !element.checkValidity()
    );

    if (invalidFields.length > 0) {
      invalidFields.forEach(showError);
      invalidFields[0].focus();
      return;
    }

    // Успех: показываем сообщение, очищаем форму, закрываем окно.
    const status = document.getElementById(form.dataset.status);
    form.reset();
    const dialog = form.closest('dialog');
    if (dialog) dialog.close();
    if (status) {
      status.hidden = false;
      status.scrollIntoView({ block: 'center' });
      status.focus();
    }
  });

  // Как только поле исправлено — ошибка исчезает.
  form.addEventListener('input', (event) => {
    const field = event.target;
    if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
      clearError(field);
    }
  });
});

// ---------- 3. Выбранный товар в форме заявки ----------
// Ссылка «Оставить заявку» ведёт на order.html?product=ethiopia.
const orderForm = document.getElementById('order-form');
const productKey = new URLSearchParams(window.location.search).get('product');
if (orderForm && productKey) {
  orderForm.elements.product.value = productKey;
}
