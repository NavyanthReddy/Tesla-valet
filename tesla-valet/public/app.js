const employeeId = new URLSearchParams(window.location.search).get('employeeId') || 'emp_001';
const attendantId = new URLSearchParams(window.location.search).get('attendantId') || new URLSearchParams(window.location.search).get('as') || 'att_1';
const page = window.location.pathname;

async function api(path, options = {}) {
  const response = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'request failed');
  }
  return data;
}

function qs(id) { return document.getElementById(id); }

function renderEmployeeView() {
  const root = qs('app');
  root.innerHTML = `
    <section class="card hero-card">
      <div class="hero-top">
        <div>
          <div class="eyebrow">Employee portal</div>
          <h2>Welcome back, Alex Rivera</h2>
          <p>Monitor your vehicles and valet progress from one streamlined view.</p>
        </div>
        <div class="pill">Live updates</div>
      </div>
      <div class="stats-grid">
        <div class="stat-box">
          <span class="label">Cars</span>
          <strong id="employee-car-count">0</strong>
        </div>
        <div class="stat-box">
          <span class="label">Active events</span>
          <strong id="employee-active-count">0</strong>
        </div>
      </div>
      <div id="employee-status" class="muted"></div>
    </section>
    <section class="card">
      <div class="section-heading">
        <h3>Your vehicles</h3>
        <span class="muted">Active events stay highlighted</span>
      </div>
      <div id="car-list" class="list-stack"></div>
    </section>
  `;

  loadEmployeeState();
}

async function loadEmployeeState() {
  const status = qs('employee-status');
  status.textContent = 'Loading…';
  try {
    const carsData = await api(`/api/cars?employeeId=${employeeId}`);
    const eventsData = await api(`/api/events?employeeId=${employeeId}`);
    const cars = carsData.cars || [];
    const events = eventsData.events || [];
    const list = qs('car-list');
    const activeCount = events.filter((event) => event.carId && !['completed', 'cancelled'].includes(event.status)).length;
    qs('employee-car-count').textContent = String(cars.length);
    qs('employee-active-count').textContent = String(activeCount);
    list.innerHTML = '';

    if (!cars.length) {
      list.innerHTML = '<div class="empty-state">No cars found for this employee.</div>';
      return;
    }

    cars.forEach((car) => {
      const activeEvent = events.find((event) => event.carId === car.id && !['completed', 'cancelled'].includes(event.status));
      const row = document.createElement('div');
      row.className = activeEvent ? 'row row-active' : 'row';
      row.innerHTML = `
        <div class="row-top">
          <strong>${car.model} • ${car.plateNumber}</strong>
          <span class="status-pill">${activeEvent ? activeEvent.status : 'Ready'}</span>
        </div>
        <div class="meta">Car ID: ${car.id}</div>
        ${activeEvent ? `<div class="meta">Status: <strong>${activeEvent.status}</strong></div>` : '<div class="muted">No active event</div>'}
        ${activeEvent && activeEvent.status === 'parked' && activeEvent.parkingLocation ? `<div class="meta">Location: ${activeEvent.parkingLocation.latitude.toFixed(4)}, ${activeEvent.parkingLocation.longitude.toFixed(4)}</div>` : ''}
        ${activeEvent ? `<div class="qr"></div>` : ''}
      `;

      if (activeEvent) {
        const qrHost = row.querySelector('.qr');
        qrHost.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/><rect x="10" y="10" width="30" height="30" fill="#111"/><rect x="60" y="10" width="30" height="30" fill="#111"/><rect x="10" y="60" width="30" height="30" fill="#111"/><rect x="60" y="60" width="30" height="30" fill="#111"/><rect x="35" y="35" width="30" height="30" fill="#111"/></svg>`;
      }

      list.appendChild(row);
    });

    status.textContent = 'Live view enabled.';
  } catch (error) {
    status.textContent = error.message;
    status.className = 'error';
  }
}

function renderAttendantView() {
  const root = qs('app');
  root.innerHTML = `
    <section class="card hero-card">
      <div class="hero-top">
        <div>
          <div class="eyebrow">Attendant portal</div>
          <h2>Run valet workflows</h2>
          <p>Start, claim, park, and return vehicles with a single scan or lookup.</p>
        </div>
        <div class="pill">Fast actions</div>
      </div>
      <label for="scan-input">Scan / paste QR payload</label>
      <div class="input-shell">
        <input id="scan-input" placeholder="Try car_001 or evt_HX2P9R" />
      </div>
      <div class="btn-row">
        <button id="scan-btn">Process QR</button>
        <button id="lookup-btn" class="secondary">Lookup by plate</button>
      </div>
      <div id="scan-result" class="muted"></div>
    </section>
    <section class="card">
      <div class="section-heading">
        <h3>Current event</h3>
        <span class="muted">Workflow state updates live here</span>
      </div>
      <div id="attendant-event"></div>
    </section>
  `;

  qs('scan-btn').addEventListener('click', handleScan);
  qs('lookup-btn').addEventListener('click', handleLookup);
  qs('scan-input').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handleScan();
  });
}

async function handleScan() {
  const value = qs('scan-input').value.trim();
  const result = qs('scan-result');
  result.innerHTML = '';

  try {
    if (!value) {
      throw new Error('Paste a car or event ID first.');
    }

    if (value.startsWith('car_')) {
      const data = await api('/api/events', { method: 'POST', body: JSON.stringify({ carId: value, attendantId }) });
      result.innerHTML = `<div class="success">Started event ${data.event.id}</div>`;
      renderAttendantEvent(data.event);
      return;
    }

    if (value.startsWith('evt_')) {
      const data = await api(`/api/events/${value}`);
      result.innerHTML = `<div class="success">Loaded event ${data.event.id}</div>`;
      renderAttendantEvent(data.event);
      return;
    }

    throw new Error('Unsupported QR payload.');
  } catch (error) {
    result.innerHTML = `<div class="error">${error.message}</div>`;
  }
}

async function handleLookup() {
  const plate = prompt('Plate number');
  const employeeId = prompt('Employee ID');
  const result = qs('scan-result');
  try {
    const data = await api(`/api/events/lookup?plate=${encodeURIComponent(plate || '')}&employeeId=${encodeURIComponent(employeeId || '')}`);
    result.innerHTML = `<div class="success">Resolved active event.</div>`;
    renderAttendantEvent(data.event);
  } catch (error) {
    result.innerHTML = `<div class="error">${error.message}</div>`;
  }
}

function renderAttendantEvent(event) {
  const host = qs('attendant-event');
  if (!host) return;
  host.innerHTML = `
    <div class="row">
      <strong>${event.id}</strong>
      <div class="meta">Status: ${event.status}</div>
      <div class="meta">Car: ${event.car?.model || event.carId}</div>
      <div class="meta">Owner: ${event.employee?.name || event.employeeId}</div>
      <div class="btn-row">
        ${event.status === 'pending' ? `<button data-action="claim">Claim</button>` : ''}
        ${event.status === 'claimed' ? `<button data-action="park">Park now</button>` : ''}
        ${event.status === 'parked' ? `<button data-action="request_return">Request return</button>` : ''}
        ${event.status === 'return_requested' ? `<button data-action="claim_return">Claim return</button>` : ''}
        ${event.status === 'return_claimed' ? `<button data-action="deliver">Mark delivered</button>` : ''}
      </div>
    </div>
  `;

  host.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => performAction(button.dataset.action, event));
  });
}

async function performAction(action, event) {
  const result = qs('scan-result');
  try {
    const payload = { action, expectedVersion: event.version, attendantId };
    if (action === 'park') {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
      });
      payload.location = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    }
    const data = await api(`/api/events/${event.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    result.innerHTML = `<div class="success">Updated to ${data.event.status}</div>`;
    renderAttendantEvent(data.event);
  } catch (error) {
    result.innerHTML = `<div class="error">${error.message}</div>`;
  }
}

function init() {
  if (page === '/attendant') {
    renderAttendantView();
    return;
  }
  renderEmployeeView();
}

init();
