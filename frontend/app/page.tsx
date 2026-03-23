type AirQualityData = {
  station: string;
  observedAt: string;
  outdoorAqi: number;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  pm25: number;
  pm10: number;
  aqiTrend: number[];
};

const mockOutdoorData: AirQualityData = {
  station: "Chiang Mai - Central",
  observedAt: "2026-03-23T10:45:00+07:00",
  outdoorAqi: 112,
  temperatureC: 32.4,
  humidityPct: 67,
  windKmh: 9.8,
  pm25: 42,
  pm10: 57,
  aqiTrend: [88, 92, 97, 104, 109, 112],
};

function predictIndoorAqi(data: AirQualityData): number {
  const humidityFactor = (data.humidityPct - 50) * 0.28;
  const temperatureFactor = (data.temperatureC - 25) * 0.6;
  const windShieldFactor = data.windKmh * 0.45;

  const predicted = data.outdoorAqi * 0.64 + humidityFactor + temperatureFactor - windShieldFactor;
  return Math.max(10, Math.round(predicted));
}

function airQualityLabel(aqi: number): { label: string; colorClass: string } {
  if (aqi <= 50) return { label: "Good", colorClass: "text-emerald-700 bg-emerald-100" };
  if (aqi <= 100) return { label: "Moderate", colorClass: "text-amber-700 bg-amber-100" };
  if (aqi <= 150) return { label: "Unhealthy for Sensitive", colorClass: "text-orange-700 bg-orange-100" };
  if (aqi <= 200) return { label: "Unhealthy", colorClass: "text-rose-700 bg-rose-100" };
  return { label: "Very Unhealthy", colorClass: "text-purple-700 bg-purple-100" };
}

export default function Home() {
  const indoorAqi = predictIndoorAqi(mockOutdoorData);
  const outdoorStatus = airQualityLabel(mockOutdoorData.outdoorAqi);
  const indoorStatus = airQualityLabel(indoorAqi);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#e6f6ff_0%,_#f0f9ff_32%,_#f8fafc_70%)] font-sans px-4 py-10 sm:px-8">
      <main className="mx-auto w-full max-w-6xl space-y-6">
        <header className="rounded-3xl border border-sky-100/70 bg-white/80 px-6 py-7 shadow-lg shadow-sky-100/60 backdrop-blur sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">Air Insight Board (Mock)</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Outdoor Conditions and Indoor AQI Prediction</h1>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Data source is mocked for now and structured like an API response. Next step is wiring this board to a live endpoint.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Outdoor Air Quality</h2>
                <p className="text-sm text-slate-500">{mockOutdoorData.station}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${outdoorStatus.colorClass}`}>
                {outdoorStatus.label}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <MetricCard label="AQI" value={mockOutdoorData.outdoorAqi.toString()} unit="index" />
              <MetricCard label="Temperature" value={mockOutdoorData.temperatureC.toFixed(1)} unit="°C" />
              <MetricCard label="Humidity" value={mockOutdoorData.humidityPct.toString()} unit="%" />
              <MetricCard label="PM2.5" value={mockOutdoorData.pm25.toString()} unit="µg/m³" />
              <MetricCard label="PM10" value={mockOutdoorData.pm10.toString()} unit="µg/m³" />
              <MetricCard label="Wind" value={mockOutdoorData.windKmh.toFixed(1)} unit="km/h" />
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Last 6 points trend (AQI)</p>
              <div className="mt-3 flex items-end gap-2">
                {mockOutdoorData.aqiTrend.map((value, index) => (
                  <div key={`${value}-${index}`} className="flex flex-1 flex-col items-center gap-2">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-sky-500 to-cyan-300"
                      style={{ height: `${Math.max(26, value * 0.8)}px` }}
                    />
                    <span className="text-xs text-slate-500">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="rounded-3xl border border-cyan-100 bg-gradient-to-br from-cyan-600 to-sky-700 p-6 text-white shadow-lg shadow-sky-200/70">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-100">Predicted Indoor</p>
            <p className="mt-5 text-sm text-cyan-100">Estimated Indoor AQI</p>
            <p className="mt-1 text-6xl font-bold leading-none">{indoorAqi}</p>
            <span className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${indoorStatus.colorClass}`}>
              {indoorStatus.label}
            </span>

            <div className="mt-7 rounded-2xl bg-white/10 p-4 text-sm">
              <p className="text-cyan-100">Observed time</p>
              <p className="mt-1 font-medium text-white">{new Date(mockOutdoorData.observedAt).toLocaleString()}</p>
            </div>

            <div className="mt-4 rounded-2xl bg-white/10 p-4 text-sm">
              <p className="text-cyan-100">Model note</p>
              <p className="mt-1 text-cyan-50">
                Indoor prediction currently uses a simple mock formula from outdoor AQI, humidity, temperature, and wind.
              </p>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}

function MetricCard({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.1em] text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{unit}</p>
    </div>
  );
}
