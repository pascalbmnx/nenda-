# NENDA — Tanzania Smart Bus Booking Experience

A frontend-only, responsive Progressive Web Application built exclusively with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** for intercity coach travel across Tanzania.

## Key Capabilities

- **18 Tanzanian Destinations & Terminals**: Centralized dataset covering Dar es Salaam (Magufuli Mbezi Luis), Dodoma (Nanenane), Arusha, Mwanza (Nyegezi), Mbeya, Morogoro, Iringa, Tanga, Moshi, Singida, Tabora, Shinyanga, Kigoma, Songea, Lindi, Mtwara, Bukoba, and Sumbawanga.
- **Dynamic Coach Search, Filters & Sorting**: Filter by max TZS fare, departure window, operator, coach category (`2+1 VIP`, `2+2 Luxury`, `2+2 Semi-Luxury`), and available seat count.
- **Interactive Top-View Seat Selection**: Select and deselect single or multiple seats with instant fare calculation and local seat occupancy persistence.
- **Tanzanian Checkout & Payment Simulation**: Validates Tanzanian mobile numbers (`+255` / `06x` / `07x`) and simulates M-Pesa, Airtel Money, Mixx by Yas, HaloPesa, and Cash at Terminal (clearly labeled as local browser simulation only).
- **Digital Boarding Passes (Offline Ready)**: Generates QR codes and downloadable PDF tickets via client-side JavaScript libraries (`qrcode-generator`, `jspdf`), stored locally in **IndexedDB** and cached via **Service Worker** for offline access.
- **8-Stage Journey Progress & Leaflet Map Simulation**: Interactive 8-stage timeline with an animated moving coach plus an interactive Leaflet & OpenStreetMap corridor simulation with start, pause, reset, speed, and manual scrubber controls.
- **Bilingual & Dual Theme**: Instant switching between **English** and **Kiswahili**, plus **Light** and **Dark** themes persisted in `LocalStorage`.

## Running Locally

### Option 1: VS Code Live Server (Recommended Static Server)
1. Open the project folder in **Visual Studio Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`).
3. Right-click `index.html` and choose **Open with Live Server**.
4. Your browser will open the app (typically `http://127.0.0.1:5500/`).

### Option 2: Any Local Static Web Server
You can serve the root directory with any static HTTP server (needed for ES modules and Service Worker registration):

```bash
npx serve .
```
or
```bash
python3 -m http.server 8080
```
Then visit `http://localhost:8080`.

### Option 3: Vite Preview / Production Build
```bash
npm install
npm run dev
```
or build static output into `dist/`:
```bash
npm run build
```

## Notes on Demo Scope
- All bookings, occupied seats, customer profiles, payment confirmations, and route tracking telemetry operate locally inside your browser using `LocalStorage` and `IndexedDB`.
- No real payments are processed and no live bus operator or GPS APIs are connected.
