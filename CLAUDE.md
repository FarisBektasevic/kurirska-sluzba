# Courier Service - Shipment Registration Page

## Project description
A web page for registering/submitting courier shipments. Simple frontend-only project (HTML/CSS/JS) with no backend.

## Tech stack
- **HTML5** - page structure
- **CSS3** - styling (custom CSS, no frameworks)
- **Vanilla JavaScript** - form validation and interactivity
- No external dependencies (no npm, no frameworks)

## Project structure
```
kurirska-sluzba/
├── index.html      # Main page with the shipment form
├── css/
│   └── style.css   # All styles
├── js/
│   └── main.js     # Form validation and logic
└── CLAUDE.md
```

## Form fields

### Sender information
- **Ime i prezime** (Full name) - text input, required
- **ID klijenta** (Client ID) - text input, required
- **Adresa** (Address) - text input, required
- **Broj** (House number) - text input, required
- **Broj telefona** (Phone number) - tel input, required

### Shipment details
- **Postarina** (Postage payment) - radio buttons: "Placa posiljalac" (Sender pays) / "Placa primalac" (Receiver pays)
- **Vrsta robe** (Type of goods) - dropdown with options: Dokument, Paket, Lomljivo, Hrana, Elektronika, Odeca, Ostalo
- **Referenca** (Reference) - text input, optional
- **Napomena** (Note) - textarea, optional
- **Otkupnina** (Cash on delivery) - number input, optional (amount to collect on delivery)

### Actions
- **Kompletiranje posiljke** (Complete shipment) - submit button that validates all required fields and submits the form
- On successful validation: show a success confirmation message
- On failed validation: highlight invalid fields with error messages

## Conventions
- UI language: **Serbian (Latin script)**
- CSS: BEM naming methodology for classes
- Responsive design (mobile-first approach)
- Color theme: professional blue-and-white palette suitable for a courier service
- Client-side validation before submitting
- Form submission shows a success message (no real backend)
