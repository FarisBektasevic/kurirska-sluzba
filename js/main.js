document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('shipmentForm');
  const successMessage = document.getElementById('successMessage');
  const newShipmentBtn = document.getElementById('newShipmentBtn');

  const fields = [
    { id: 'fullName', errorId: 'fullNameError', message: 'Ime i prezime je obavezno polje.' },
    { id: 'clientId', errorId: 'clientIdError', message: 'ID klijenta je obavezno polje.' },
    { id: 'address', errorId: 'addressError', message: 'Adresa je obavezno polje.' },
    { id: 'houseNumber', errorId: 'houseNumberError', message: 'Broj je obavezno polje.' },
    { id: 'phone', errorId: 'phoneError', message: 'Broj telefona je obavezno polje.' },
  ];

  function validateField(field) {
    const input = document.getElementById(field.id);
    const error = document.getElementById(field.errorId);
    const value = input.value.trim();

    if (!value) {
      input.classList.add('form__input--invalid');
      error.textContent = field.message;
      return false;
    }

    input.classList.remove('form__input--invalid');
    error.textContent = '';
    return true;
  }

  function validatePostage() {
    const error = document.getElementById('postageError');
    const checked = document.querySelector('input[name="postage"]:checked');

    if (!checked) {
      error.textContent = 'Izaberite ko plaća poštarinu.';
      return false;
    }

    error.textContent = '';
    return true;
  }

  function validateGoodsType() {
    const select = document.getElementById('goodsType');
    const error = document.getElementById('goodsTypeError');

    if (!select.value) {
      select.classList.add('form__select--invalid');
      error.textContent = 'Izaberite vrstu robe.';
      return false;
    }

    select.classList.remove('form__select--invalid');
    error.textContent = '';
    return true;
  }

  // Live validation - clear errors on input
  fields.forEach(field => {
    const input = document.getElementById(field.id);
    input.addEventListener('input', () => validateField(field));
  });

  document.querySelectorAll('input[name="postage"]').forEach(radio => {
    radio.addEventListener('change', validatePostage);
  });

  document.getElementById('goodsType').addEventListener('change', validateGoodsType);

  // Form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    fields.forEach(field => {
      if (!validateField(field)) isValid = false;
    });

    if (!validatePostage()) isValid = false;
    if (!validateGoodsType()) isValid = false;

    if (!isValid) {
      const firstError = form.querySelector('.form__input--invalid, .form__select--invalid');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }
      return;
    }

    // Success
    form.style.display = 'none';
    successMessage.classList.add('success--visible');
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // New shipment button
  newShipmentBtn.addEventListener('click', () => {
    form.reset();
    form.style.display = '';
    successMessage.classList.remove('success--visible');

    // Clear all error states
    document.querySelectorAll('.form__input--invalid').forEach(el => {
      el.classList.remove('form__input--invalid');
    });
    document.querySelectorAll('.form__select--invalid').forEach(el => {
      el.classList.remove('form__select--invalid');
    });
    document.querySelectorAll('.form__error').forEach(el => {
      el.textContent = '';
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
