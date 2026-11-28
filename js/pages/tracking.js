import { DESTINATIONS, getDestinationById } from '../data/destinations.js';
import { formatDuration, getRouteMetadata } from '../data/routes.js';
import { t } from '../data/i18n.js';
import { buildRouteCoordinates, interpolateAlongPolyline } from '../services/tracking.js';
import { icon } from '../components/icons.js';
import { escapeHtml } from '../components/notifications.js';

export function renderTrackingPage(ctx) {
  const { lang, trackingRoute } = ctx;
  let fromId = trackingRoute.fromId || 'dar';
  let toId = trackingRoute.toId || 'arusha';

  const html = `
    <section class="section-tight">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">${escapeHtml(t('trackingSimBadge', lang))}</div>
            <h1 class="section-title">${escapeHtml(t('trackingTitle', lang))}</h1>
            <p class="section-subtitle">
              Configure a Tanzanian corridor and control the simulated coach animation along the route map.
            </p>
          </div>
        </div>

        <div class="surface-card" style="padding:18px 20px;margin-bottom:24px;">
          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:12px;align-items:end;">
            <div class="field-group">
              <label class="field-label" for="track-from-select">Departure Terminal</label>
              <select id="track-from-select" class="select-control">
                ${DESTINATIONS.map((d) => `<option value="${d.id}" ${d.id === fromId ? 'selected' : ''}>${escapeHtml(d.city)} — ${escapeHtml(d.terminal)}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="track-to-select">Destination Terminal</label>
              <select id="track-to-select" class="select-control">
                ${DESTINATIONS.map((d) => `<option value="${d.id}" ${d.id === toId ? 'selected' : ''}>${escapeHtml(d.city)} — ${escapeHtml(d.terminal)}</option>`).join('')}
              </select>
            </div>
            <button type="button" id="track-apply-route" class="btn btn-primary">Load Route</button>
          </div>
        </div>

        <div class="tracking-layout">
          <div class="surface-card" style="padding:14px;">
            <div class="map-frame">
              <div id="nenda-leaflet-map" aria-label="Interactive Tanzania Bus Route Simulation Map"></div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding-top:14px;">
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button type="button" id="sim-start-btn" class="btn btn-primary btn-sm">
                  ${icon('play', 14)} ${escapeHtml(t('startSim', lang))}
                </button>
                <button type="button" id="sim-pause-btn" class="btn btn-secondary btn-sm">
                  ${icon('pause', 14)} ${escapeHtml(t('pauseSim', lang))}
                </button>
                <button type="button" id="sim-reset-btn" class="btn btn-outline btn-sm">
                  ${icon('reset', 14)} ${escapeHtml(t('resetSim', lang))}
                </button>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <label for="sim-speed-select" style="font-size:0.8rem;color:var(--text-muted);">Sim Speed:</label>
                <select id="sim-speed-select" class="select-control" style="width:auto;min-height:34px;padding-block:4px;">
                  <option value="1">1x</option>
                  <option value="2">2x</option>
                  <option value="4">4x</option>
                </select>
              </div>
            </div>
          </div>

          <aside class="surface-card" style="padding:22px;display:flex;flex-direction:column;gap:16px;">
            <div>
              <div style="font-size:0.78rem;font-weight:700;color:var(--status-warning);">
                Local Simulation Data (Not Real-World GPS)
              </div>
              <h2 id="track-route-heading" style="font-size:1.25rem;margin-top:4px;"></h2>
              <div id="track-route-meta" class="meta-line" style="margin-top:4px;"></div>
            </div>

            <div style="padding:14px;border-radius:12px;background:var(--bg-surface-subtle);">
              <div style="display:flex;justify-content:space-between;font-size:0.86rem;margin-bottom:8px;">
                <span>Simulated Route Progress</span>
                <strong id="track-pct" class="mono">0%</strong>
              </div>
              <div style="height:8px;border-radius:99px;background:var(--border-strong);overflow:hidden;">
                <div id="track-bar" style="height:100%;width:0%;background:var(--accent-primary);transition:width 0.1s linear;"></div>
              </div>
              <div style="margin-top:12px;display:flex;flex-direction:column;gap:6px;font-size:0.86rem;">
                <div style="display:flex;justify-content:space-between;">
                  <span style="color:var(--text-muted);">Simulated Position</span>
                  <span id="track-coords" class="mono">-</span>
                </div>
                <div style="display:flex;justify-content:space-between;">
                  <span style="color:var(--text-muted);">Remaining Distance</span>
                  <span id="track-rem-km" class="mono">-</span>
                </div>
                <div style="display:flex;justify-content:space-between;">
                  <span style="color:var(--text-muted);">Simulated ETA Remaining</span>
                  <span id="track-eta" class="mono">-</span>
                </div>
              </div>
            </div>

            <div>
              <h3 style="font-size:0.95rem;margin-bottom:8px;">Terminal Details</h3>
              <div style="display:flex;flex-direction:column;gap:10px;font-size:0.85rem;">
                <div>
                  <span style="color:var(--text-muted);display:block;">Departure</span>
                  <strong id="track-dep-term"></strong>
                </div>
                <div>
                  <span style="color:var(--text-muted);display:block;">Arrival</span>
                  <strong id="track-arr-term"></strong>
                </div>
              </div>
            </div>

            <div>
              <label for="track-scrubber" class="field-label" style="display:block;margin-bottom:6px;">Manual Position Scrubber</label>
              <input type="range" id="track-scrubber" min="0" max="100" value="0" style="width:100%;accent-color:var(--accent-primary);" />
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;

  return {
    html,
    onMount(root) {
      let map = null;
      let routeLine = null;
      let traveledLine = null;
      let busMarker = null;
      let depMarker = null;
      let arrMarker = null;

      let waypoints = [];
      let routeMeta = null;
      let progress = 0; // 0..1
      let running = false;
      let speed = 1;
      let rafId = null;
      let lastTs = null;

      const updateTelemetry = () => {
        const pos = interpolateAlongPolyline(waypoints, progress);
        const pct = Math.round(progress * 100);
        const remKm = Math.max(0, Math.round(routeMeta.distanceKm * (1 - progress)));
        const remMin = Math.max(0, Math.round(routeMeta.durationMin * (1 - progress)));

        root.querySelector('#track-pct').textContent = `${pct}%`;
        root.querySelector('#track-bar').style.width = `${pct}%`;
        root.querySelector('#track-scrubber').value = String(pct);
        root.querySelector('#track-coords').textContent = `${pos[0].toFixed(3)}, ${pos[1].toFixed(3)}`;
        root.querySelector('#track-rem-km').textContent = `${remKm} km`;
        root.querySelector('#track-eta').textContent = remMin === 0 ? 'Arrived (Sim)' : formatDuration(remMin);

        if (busMarker) {
          busMarker.setLatLng(pos);
        }

        if (traveledLine && window.L) {
          const idxLimit = Math.max(1, Math.floor(progress * (waypoints.length - 1)));
          const partial = [...waypoints.slice(0, idxLimit + 1), pos];
          traveledLine.setLatLngs(partial);
        }
      };

      const renderFallbackMap = () => {
        const mapBox = root.querySelector('#nenda-leaflet-map');
        mapBox.innerHTML = `
          <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;">
            <strong>Interactive Route Corridor (${escapeHtml(routeMeta.from.city)} → ${escapeHtml(routeMeta.to.city)})</strong>
            <p style="font-size:0.88rem;margin-top:8px;max-width:40ch;">
              OpenStreetMap tiles require connectivity. Simulated progress controls and telemetry on the right remain fully active offline.
            </p>
          </div>
        `;
      };

      const loadRoute = () => {
        const fromSel = root.querySelector('#track-from-select').value;
        const toSel = root.querySelector('#track-to-select').value;
        fromId = fromSel;
        toId = fromSel === toSel ? DESTINATIONS.find((d) => d.id !== fromSel).id : toSel;
        root.querySelector('#track-to-select').value = toId;
        ctx.setTrackingRoute(fromId, toId);

        routeMeta = getRouteMetadata(fromId, toId);
        waypoints = buildRouteCoordinates(fromId, toId);
        progress = 0;

        root.querySelector('#track-route-heading').textContent = `${routeMeta.from.city} → ${routeMeta.to.city}`;
        root.querySelector('#track-route-meta').innerHTML = `
          <span class="tabular-nums">${routeMeta.distanceKm} km</span>
          <span class="meta-sep">·</span>
          <span class="tabular-nums">${formatDuration(routeMeta.durationMin)}</span>
        `;
        root.querySelector('#track-dep-term').textContent = routeMeta.from.terminal;
        root.querySelector('#track-arr-term').textContent = routeMeta.to.terminal;

        if (!window.L) {
          renderFallbackMap();
          updateTelemetry();
          return;
        }

        if (!map) {
          map = window.L.map('nenda-leaflet-map', { zoomControl: true }).setView([-6.3, 35.8], 6);
          window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 18
          }).addTo(map);
        }

        if (routeLine) map.removeLayer(routeLine);
        if (traveledLine) map.removeLayer(traveledLine);
        if (busMarker) map.removeLayer(busMarker);
        if (depMarker) map.removeLayer(depMarker);
        if (arrMarker) map.removeLayer(arrMarker);

        routeLine = window.L.polyline(waypoints, {
          color: '#64748B',
          weight: 4,
          dashArray: '8 8',
          opacity: 0.75
        }).addTo(map);

        traveledLine = window.L.polyline([waypoints[0]], {
          color: '#4338CA',
          weight: 5,
          opacity: 0.95
        }).addTo(map);

        depMarker = window.L.circleMarker(waypoints[0], {
          radius: 7,
          color: '#059669',
          fillColor: '#10B981',
          fillOpacity: 1
        })
          .addTo(map)
          .bindPopup(`<strong>Departure:</strong> ${escapeHtml(routeMeta.from.terminal)}`);

        arrMarker = window.L.circleMarker(waypoints[waypoints.length - 1], {
          radius: 7,
          color: '#DC2626',
          fillColor: '#EF4444',
          fillOpacity: 1
        })
          .addTo(map)
          .bindPopup(`<strong>Destination:</strong> ${escapeHtml(routeMeta.to.terminal)}`);

        const busIcon = window.L.divIcon({
          className: 'nenda-map-bus-icon',
          html: `<div style="width:34px;height:34px;border-radius:10px;background:#4338CA;color:#ffffff;display:flex;align-items:center;justify-content:center;border:2px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);">${icon('bus', 18)}</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17]
        });

        busMarker = window.L.marker(waypoints[0], { icon: busIcon }).addTo(map);
        map.fitBounds(routeLine.getBounds(), { padding: [36, 36] });
        updateTelemetry();
      };

      const tick = (ts) => {
        if (!running) return;
        if (lastTs === null) lastTs = ts;
        const dt = (ts - lastTs) / 1000;
        lastTs = ts;

        progress = Math.min(1, progress + dt * 0.045 * speed);
        updateTelemetry();

        if (progress >= 1) {
          running = false;
          lastTs = null;
          return;
        }
        rafId = requestAnimationFrame(tick);
      };

      loadRoute();

      root.querySelector('#track-apply-route')?.addEventListener('click', () => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        lastTs = null;
        loadRoute();
      });

      root.querySelector('#sim-start-btn')?.addEventListener('click', () => {
        if (progress >= 1) progress = 0;
        if (!running) {
          running = true;
          lastTs = null;
          rafId = requestAnimationFrame(tick);
        }
      });

      root.querySelector('#sim-pause-btn')?.addEventListener('click', () => {
        running = false;
        lastTs = null;
        if (rafId) cancelAnimationFrame(rafId);
      });

      root.querySelector('#sim-reset-btn')?.addEventListener('click', () => {
        running = false;
        lastTs = null;
        if (rafId) cancelAnimationFrame(rafId);
        progress = 0;
        updateTelemetry();
      });

      root.querySelector('#sim-speed-select')?.addEventListener('change', (e) => {
        speed = Number(e.target.value) || 1;
      });

      root.querySelector('#track-scrubber')?.addEventListener('input', (e) => {
        progress = Number(e.target.value) / 100;
        updateTelemetry();
      });

      return () => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        if (map) {
          map.remove();
          map = null;
        }
      };
    }
  };
}
