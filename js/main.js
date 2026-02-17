document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('shipmentForm');
  const successMessage = document.getElementById('successMessage');
  const newShipmentBtn = document.getElementById('newShipmentBtn');

  // CSV upload elements
  const uploadZone = document.getElementById('uploadZone');
  const uploadBtn = document.getElementById('uploadBtn');
  const csvFileInput = document.getElementById('csvFileInput');
  const importSection = document.getElementById('importSection');
  const importTableBody = document.getElementById('importTableBody');
  const importCount = document.getElementById('importCount');
  const clearImportBtn = document.getElementById('clearImportBtn');

  let importedData = [];

  const fields = [
    { id: 'fullName', errorId: 'fullNameError', message: 'Ime i prezime je obavezno polje.' },
    { id: 'clientId', errorId: 'clientIdError', message: 'ID klijenta je obavezno polje.' },
    { id: 'address', errorId: 'addressError', message: 'Adresa je obavezno polje.' },
    { id: 'houseNumber', errorId: 'houseNumberError', message: 'Broj je obavezno polje.' },
    { id: 'city', errorId: 'cityError', message: 'Grad je obavezno polje.' },
    { id: 'phone', errorId: 'phoneError', message: 'Broj telefona je obavezno polje.' },
  ];

  // ===== Validation =====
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

  // ===== CSV Import =====

  // Parse CSV handling quoted fields with commas
  function parseCSV(text) {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = parseCSVLine(lines[0]);
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length < 2) continue;
      const row = {};
      headers.forEach((header, idx) => {
        row[header.trim()] = (values[idx] || '').trim();
      });
      rows.push(row);
    }

    return rows;
  }

  function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (inQuotes) {
        if (char === '"') {
          if (i + 1 < line.length && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          current += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          result.push(current);
          current = '';
        } else {
          current += char;
        }
      }
    }
    result.push(current);
    return result;
  }

  // Map CSV "Sadržaj" to form goodsType value
  function mapGoodsType(sadrzaj) {
    if (!sadrzaj) return 'ostalo';
    const lower = sadrzaj.toLowerCase();
    if (lower.includes('tekstil') || lower.includes('odeć') || lower.includes('odec')) return 'odeca';
    if (lower.includes('dokument')) return 'dokument';
    if (lower.includes('elektron')) return 'elektronika';
    if (lower.includes('hrana')) return 'hrana';
    if (lower.includes('lomljiv')) return 'lomljivo';
    if (lower.includes('paket')) return 'paket';
    return 'ostalo';
  }

  // Map CSV "Plaća" to postage radio value
  function mapPostage(placa) {
    if (!placa) return '';
    const lower = placa.toLowerCase();
    if (lower.includes('primalac')) return 'primalac';
    return 'posiljalac';
  }

  // Extract house number from address (last number in string)
  function extractHouseNumber(address) {
    if (!address) return { street: '', number: '' };
    const match = address.match(/^(.+?)\s+(\d+\S*)$/);
    if (match) {
      return { street: match[1], number: match[2] };
    }
    return { street: address, number: '' };
  }

  // Parse otkup value (handles "18,870.00" and "18870.00" formats)
  function parseOtkup(value) {
    if (!value) return '';
    const cleaned = value.replace(/,/g, '').trim();
    const num = parseFloat(cleaned);
    return isNaN(num) || num === 0 ? '' : num.toFixed(2);
  }

  // Render import table
  function renderTable(data) {
    importTableBody.innerHTML = '';
    importCount.textContent = data.length;

    data.forEach((row, index) => {
      const tr = document.createElement('tr');
      if (row._filled) tr.classList.add('import-table__row--filled');

      tr.innerHTML =
        '<td>' + (index + 1) + '</td>' +
        '<td>' + escapeHtml(row['Naziv'] || '') + '</td>' +
        '<td>' + escapeHtml(row['Adresa'] || '') + '</td>' +
        '<td>' + escapeHtml(row['Grad'] || '') + '</td>' +
        '<td>' + escapeHtml(row['Telefon'] || '') + '</td>' +
        '<td>' + escapeHtml(row['Otkup'] || '') + '</td>' +
        '<td><button class="import-table__fill-btn" data-index="' + index + '">' +
        (row._filled ? 'Ponovo' : 'Popuni') + '</button></td>';

      importTableBody.appendChild(tr);
    });

    importSection.style.display = '';
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Fill form from CSV row
  function fillForm(row) {
    // Reset form first
    form.reset();
    form.style.display = '';
    successMessage.classList.remove('success--visible');

    // Clear errors
    document.querySelectorAll('.form__input--invalid').forEach(el => el.classList.remove('form__input--invalid'));
    document.querySelectorAll('.form__select--invalid').forEach(el => el.classList.remove('form__select--invalid'));
    document.querySelectorAll('.form__error').forEach(el => { el.textContent = ''; });

    // Fill fields
    const { street, number } = extractHouseNumber(row['Adresa'] || '');

    document.getElementById('fullName').value = row['Naziv'] || '';
    document.getElementById('clientId').value = row['Kod pošiljke'] || '';
    document.getElementById('address').value = street;
    document.getElementById('houseNumber').value = number;
    document.getElementById('city').value = row['Grad'] || '';
    document.getElementById('phone').value = row['Telefon'] || '';
    document.getElementById('reference').value = row['Referenca'] || '';
    document.getElementById('note').value = row['Napomena'] || '';
    document.getElementById('packageCount').value = row['Broj paketa'] || '1';
    document.getElementById('weight').value = row['Masa [Kg]'] || '';

    const otkup = parseOtkup(row['Otkup']);
    document.getElementById('cod').value = otkup;

    // Set postage radio
    const postageValue = mapPostage(row['Plaća']);
    if (postageValue) {
      const radio = document.querySelector('input[name="postage"][value="' + postageValue + '"]');
      if (radio) radio.checked = true;
    }

    // Set goods type
    const goodsValue = mapGoodsType(row['Sadržaj']);
    document.getElementById('goodsType').value = goodsValue;

    // Mark as filled
    row._filled = true;
    renderTable(importedData);

    // Scroll to form
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Handle file selection
  function handleFile(file) {
    if (!file || !file.name.endsWith('.csv')) {
      alert('Molimo izaberite CSV fajl.');
      return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
      const text = e.target.result;
      importedData = parseCSV(text);

      if (importedData.length === 0) {
        alert('CSV fajl je prazan ili neispravan.');
        return;
      }

      renderTable(importedData);
    };
    reader.readAsText(file, 'UTF-8');
  }

  // Upload button click
  uploadBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    csvFileInput.click();
  });

  // Click on upload zone
  uploadZone.addEventListener('click', () => {
    csvFileInput.click();
  });

  // File input change
  csvFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  });

  // Drag and drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('upload__zone--dragover');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('upload__zone--dragover');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('upload__zone--dragover');
    if (e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  // Table fill button click (event delegation)
  importTableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('.import-table__fill-btn');
    if (!btn) return;
    const index = parseInt(btn.dataset.index, 10);
    if (importedData[index]) {
      fillForm(importedData[index]);
    }
  });

  // Clear import
  clearImportBtn.addEventListener('click', () => {
    importedData = [];
    importTableBody.innerHTML = '';
    importSection.style.display = 'none';
    csvFileInput.value = '';
  });
});
