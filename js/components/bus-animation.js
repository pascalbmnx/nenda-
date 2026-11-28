export function renderAnimatedBusStage() {
  return `
    <div class="hero-road-stage" aria-hidden="true">
      <svg viewBox="0 0 680 112" width="100%" height="112" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="coachShell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F8FAFC" />
            <stop offset="100%" stop-color="#CBD5E1" />
          </linearGradient>
          <linearGradient id="coachStripe" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#4338CA" />
            <stop offset="100%" stop-color="#3B82F6" />
          </linearGradient>
        </defs>

        <!-- Distant drifting clouds -->
        <g class="anim-cloud-slow" opacity="0.22">
          <ellipse cx="120" cy="22" rx="46" ry="11" fill="#E2E8F0" />
          <ellipse cx="145" cy="19" rx="28" ry="10" fill="#E2E8F0" />
          <ellipse cx="470" cy="24" rx="52" ry="12" fill="#E2E8F0" />
          <ellipse cx="500" cy="20" rx="30" ry="10" fill="#E2E8F0" />
        </g>

        <!-- Horizon hills -->
        <path d="M0 78 Q140 52 310 74 T680 72 L680 86 L0 86 Z" fill="#1E293B" opacity="0.7" />

        <!-- Asphalt Highway -->
        <rect x="0" y="84" width="680" height="28" fill="#0F172A" />
        <line x1="0" y1="84" x2="680" y2="84" stroke="#334155" stroke-width="1.5" />

        <!-- Animated Road Dashes -->
        <g class="anim-road-dashes">
          <rect x="0" y="96" width="52" height="3.5" rx="1.75" fill="#64748B" />
          <rect x="108" y="96" width="52" height="3.5" rx="1.75" fill="#64748B" />
          <rect x="216" y="96" width="52" height="3.5" rx="1.75" fill="#64748B" />
          <rect x="324" y="96" width="52" height="3.5" rx="1.75" fill="#64748B" />
          <rect x="432" y="96" width="52" height="3.5" rx="1.75" fill="#64748B" />
          <rect x="540" y="96" width="52" height="3.5" rx="1.75" fill="#64748B" />
          <rect x="648" y="96" width="52" height="3.5" rx="1.75" fill="#64748B" />
          <rect x="756" y="96" width="52" height="3.5" rx="1.75" fill="#64748B" />
        </g>

        <!-- Moving NENDA Executive Coach -->
        <g class="anim-bus-cruise">
          <!-- Natural ground shadow -->
          <ellipse cx="340" cy="87" rx="98" ry="5" fill="#000000" opacity="0.55" />

          <g class="anim-bus-suspension">
            <!-- Body Shell -->
            <path d="M242 42 Q242 30 256 30 L414 30 Q432 30 438 46 L442 74 Q442 80 434 80 L248 80 Q242 80 242 73 Z" fill="url(#coachShell)" />
            <!-- Indigo Accent Band -->
            <path d="M242 62 L440 62 L441 72 L242 72 Z" fill="url(#coachStripe)" />
            <!-- Panoramic Windows -->
            <rect x="252" y="37" width="32" height="19" rx="3" fill="#0F172A" />
            <rect x="288" y="37" width="32" height="19" rx="3" fill="#0F172A" />
            <rect x="324" y="37" width="32" height="19" rx="3" fill="#0F172A" />
            <rect x="360" y="37" width="32" height="19" rx="3" fill="#0F172A" />
            <path d="M398 37 L424 37 Q432 37 435 56 L398 56 Z" fill="#0F172A" />
            <!-- Headlight glow -->
            <ellipse cx="440" cy="70" rx="4" ry="2.5" fill="#FDE047" />
            <polygon points="442,68 486,60 486,80 442,73" fill="#FEF08A" opacity="0.14" />
            <!-- Tail light -->
            <rect x="241" y="65" width="3" height="7" rx="1" fill="#EF4444" />

            <!-- Rear Rotating Wheel -->
            <g class="anim-wheel" transform="translate(284, 80)">
              <circle cx="0" cy="0" r="10.5" fill="#0B1426" stroke="#475569" stroke-width="2" />
              <circle cx="0" cy="0" r="4.5" fill="#94A3B8" />
              <line x1="-6" y1="0" x2="6" y2="0" stroke="#E2E8F0" stroke-width="1.3" />
              <line x1="0" y1="-6" x2="0" y2="6" stroke="#E2E8F0" stroke-width="1.3" />
            </g>

            <!-- Front Rotating Wheel -->
            <g class="anim-wheel" transform="translate(402, 80)">
              <circle cx="0" cy="0" r="10.5" fill="#0B1426" stroke="#475569" stroke-width="2" />
              <circle cx="0" cy="0" r="4.5" fill="#94A3B8" />
              <line x1="-6" y1="0" x2="6" y2="0" stroke="#E2E8F0" stroke-width="1.3" />
              <line x1="0" y1="-6" x2="0" y2="6" stroke="#E2E8F0" stroke-width="1.3" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  `;
}
