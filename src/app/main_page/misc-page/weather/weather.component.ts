import { Component, OnDestroy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

interface GeoLocation {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface HourlyItem {
  time: string;
  tempF: number;
  condition: string;
  icon: string;
  fillPercent: number;
}

interface DailyItem {
  day: string;
  condition: string;
  icon: string;
  maxF: number;
  minF: number;
}

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './weather.component.html',
  styleUrl: './weather.component.scss'
})
export class WeatherComponent implements OnDestroy {
  city = 'New York';
  suggestions: GeoLocation[] = [];
  loading = false;
  error = '';

  current: {
    name: string;
    tempF: number;
    lowF: number;
    highF: number;
    condition: string;
    icon: string;
    aqi: number | null;
    euAqi: number | null;
    pm25: number | null;
    pm10: number | null;
    ozone: number | null;
    no2: number | null;
    windMph: number;
    windDir: string;
  } | null = null;

  hourly: HourlyItem[] = [];
  hourlyCurvePath = '';
  hourlyAreaPath = '';
  weekly: DailyItem[] = [];

  private debounceId: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.lookup();
  }

  ngOnDestroy(): void {
    if (this.debounceId !== null) {
      clearTimeout(this.debounceId);
    }
  }

  onCityInput(event: Event): void {
    this.city = (event.target as HTMLInputElement).value;
    if (this.debounceId !== null) {
      clearTimeout(this.debounceId);
    }
    const query = this.city.trim();
    if (query.length < 2) {
      this.suggestions = [];
      return;
    }
    this.debounceId = setTimeout(() => this.fetchSuggestions(query), 250);
  }

  async fetchSuggestions(query: string): Promise<void> {
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5`
      );
      const data = await res.json();
      this.suggestions = data.results ?? [];
    } catch {
      this.suggestions = [];
    }
  }

  selectSuggestion(loc: GeoLocation): void {
    this.city = loc.name;
    this.suggestions = [];
    this.fetchWeatherForLocation(loc);
  }

  async lookup(): Promise<void> {
    const query = this.city.trim();
    if (!query) return;
    this.suggestions = [];
    this.loading = true;
    this.error = '';

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`
      );
      const geo = await geoRes.json();
      const loc: GeoLocation | undefined = geo.results?.[0];
      if (!loc) {
        this.error = 'City not found';
        this.current = null;
        this.hourly = [];
        this.weekly = [];
        this.loading = false;
        return;
      }
      await this.fetchWeatherForLocation(loc);
    } catch {
      this.error = 'Failed to fetch weather';
      this.loading = false;
    }
  }

  private async fetchWeatherForLocation(loc: GeoLocation): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      const [wxRes, aqiRes] = await Promise.all([
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=7`
        ),
        fetch(
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.latitude}&longitude=${loc.longitude}&current=us_aqi,european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide`
        )
      ]);

      const wx = await wxRes.json();
      const aqiData = await aqiRes.json();

      this.current = {
        name: `${loc.name}${loc.admin1 ? ', ' + loc.admin1 : ''}${loc.country ? ', ' + loc.country : ''}`,
        tempF: Math.round(wx.current.temperature_2m),
        lowF: Math.round(wx.daily.temperature_2m_min[0]),
        highF: Math.round(wx.daily.temperature_2m_max[0]),
        condition: this.describeWeather(wx.current.weather_code),
        icon: this.getWeatherIcon(wx.current.weather_code, wx.current.is_day === 1),
        aqi: aqiData.current?.us_aqi ?? null,
        euAqi: aqiData.current?.european_aqi ?? null,
        pm25: aqiData.current?.pm2_5 ?? null,
        pm10: aqiData.current?.pm10 ?? null,
        ozone: aqiData.current?.ozone ?? null,
        no2: aqiData.current?.nitrogen_dioxide ?? null,
        windMph: Math.round(wx.current.wind_speed_10m),
        windDir: this.degreesToCompass(wx.current.wind_direction_10m)
      };

      const nowIso = (wx.current.time as string).slice(0, 13);
      const times: string[] = wx.hourly.time;
      let startIdx = times.findIndex((t) => t.startsWith(nowIso));
      if (startIdx < 0) startIdx = 0;

      const hourlySlice = times.slice(startIdx, startIdx + 24).map((t, idx) => {
        const i = startIdx + idx;
        const hourNum = Number(t.slice(11, 13));
        const label =
          hourNum === 0 ? '12 AM' : hourNum < 12 ? `${hourNum} AM` : hourNum === 12 ? '12 PM' : `${hourNum - 12} PM`;
        return {
          time: label,
          tempF: Math.round(wx.hourly.temperature_2m[i]),
          condition: this.describeWeather(wx.hourly.weather_code[i]),
          icon: this.getWeatherIcon(wx.hourly.weather_code[i], wx.hourly.is_day[i] === 1)
        };
      });

      const temps = hourlySlice.map((h) => h.tempF);
      const minH = Math.min(...temps);
      const maxH = Math.max(...temps);
      const span = maxH - minH;

      this.hourly = hourlySlice.map((h) => ({
        ...h,
        fillPercent: span === 0 ? 50 : Math.round(((h.tempF - minH) / span) * 100)
      }));

      this.buildHourlyCurve();

      this.weekly = (wx.daily.time as string[]).map((d, i) => {
        const date = new Date(d + 'T12:00:00');
        const day = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        return {
          day,
          condition: this.describeWeather(wx.daily.weather_code[i]),
          icon: this.getWeatherIcon(wx.daily.weather_code[i], true),
          maxF: Math.round(wx.daily.temperature_2m_max[i]),
          minF: Math.round(wx.daily.temperature_2m_min[i])
        };
      });
    } catch {
      this.error = 'Failed to fetch weather';
    } finally {
      this.loading = false;
    }
  }

  private buildHourlyCurve(): void {
    if (this.hourly.length === 0) {
      this.hourlyCurvePath = '';
      this.hourlyAreaPath = '';
      return;
    }
    const pts = this.hourly.map((h, i) => ({
      x: i * 100 + 50,
      y: 92 - (h.fillPercent / 100) * 78
    }));

    let d = `M 0 ${pts[0].y} L ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${this.hourly.length * 100} ${last.y}`;

    this.hourlyCurvePath = d;
    this.hourlyAreaPath = `${d} L ${this.hourly.length * 100} 100 L 0 100 Z`;
  }

  private degreesToCompass(deg: number): string {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  private getWeatherIcon(code: number, isDay: boolean): string {
    if (code === 0) return isDay ? '☀️' : '🌙';
    if (code <= 3 || code === 45 || code === 48) return '☁️';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return '💧';
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return '❄️';
    if (code >= 95) return '⚡';
    return '☁️';
  }

  private describeWeather(code: number): string {
    if (code === 0) return 'Clear';
    if (code <= 3) return 'Partly Cloudy';
    if (code === 45 || code === 48) return 'Foggy';
    if (code >= 51 && code <= 57) return 'Drizzle';
    if (code >= 61 && code <= 67) return 'Rain';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Showers';
    if (code >= 85 && code <= 86) return 'Snow Showers';
    if (code >= 95) return 'Thunderstorm';
    return 'Cloudy';
  }
}
