import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { AchievementsService } from '../../../services/achievements.service';

export interface UnitDef {
  id: string;
  label: string;
  abbr: string;
  categoryId: string;
  toBase: (val: number) => number;
  fromBase: (base: number) => number;
}

export interface CategoryDef {
  id: string;
  label: string;
  defaultFrom: string;
  defaultTo: string;
  units: UnitDef[];
}

function linearUnit(
  categoryId: string,
  id: string,
  label: string,
  abbr: string,
  factorToBase: number
): UnitDef {
  return {
    categoryId,
    id: `${categoryId}:${id}`,
    label,
    abbr,
    toBase: (v) => v * factorToBase,
    fromBase: (b) => b / factorToBase
  };
}

const CATEGORIES: CategoryDef[] = [
  {
    id: 'distance',
    label: 'Distance',
    defaultFrom: 'distance:mi',
    defaultTo: 'distance:km',
    units: [
      linearUnit('distance', 'mm', 'Millimeter', 'mm', 0.001),
      linearUnit('distance', 'cm', 'Centimeter', 'cm', 0.01),
      linearUnit('distance', 'm', 'Meter', 'm', 1),
      linearUnit('distance', 'km', 'Kilometer', 'km', 1000),
      linearUnit('distance', 'in', 'Inch', 'in', 0.0254),
      linearUnit('distance', 'ft', 'Foot', 'ft', 0.3048),
      linearUnit('distance', 'yd', 'Yard', 'yd', 0.9144),
      linearUnit('distance', 'mi', 'Mile', 'mi', 1609.344),
      linearUnit('distance', 'nmi', 'Nautical Mile', 'nmi', 1852)
    ]
  },
  {
    id: 'time',
    label: 'Time',
    defaultFrom: 'time:hr',
    defaultTo: 'time:min',
    units: [
      linearUnit('time', 'ms', 'Millisecond', 'ms', 0.001),
      linearUnit('time', 's', 'Second', 's', 1),
      linearUnit('time', 'min', 'Minute', 'min', 60),
      linearUnit('time', 'hr', 'Hour', 'hr', 3600),
      linearUnit('time', 'day', 'Day', 'd', 86400),
      linearUnit('time', 'wk', 'Week', 'wk', 604800),
      linearUnit('time', 'mo', 'Month (avg)', 'mo', 2629800),
      linearUnit('time', 'yr', 'Year', 'yr', 31557600)
    ]
  },
  {
    id: 'weight',
    label: 'Weight',
    defaultFrom: 'weight:lb',
    defaultTo: 'weight:kg',
    units: [
      linearUnit('weight', 'mg', 'Milligram', 'mg', 0.000001),
      linearUnit('weight', 'g', 'Gram', 'g', 0.001),
      linearUnit('weight', 'kg', 'Kilogram', 'kg', 1),
      linearUnit('weight', 't', 'Metric Ton', 't', 1000),
      linearUnit('weight', 'oz', 'Ounce', 'oz', 0.028349523125),
      linearUnit('weight', 'lb', 'Pound', 'lb', 0.45359237),
      linearUnit('weight', 'st', 'Stone', 'st', 6.35029318),
      linearUnit('weight', 'ton', 'US Ton', 'ton', 907.18474)
    ]
  },
  {
    id: 'volume',
    label: 'Volume',
    defaultFrom: 'volume:gal',
    defaultTo: 'volume:l',
    units: [
      linearUnit('volume', 'ml', 'Milliliter', 'mL', 0.001),
      linearUnit('volume', 'l', 'Liter', 'L', 1),
      linearUnit('volume', 'm3', 'Cubic Meter', 'm³', 1000),
      linearUnit('volume', 'tsp', 'Teaspoon (US)', 'tsp', 0.00492892159375),
      linearUnit('volume', 'tbsp', 'Tablespoon (US)', 'tbsp', 0.01478676478125),
      linearUnit('volume', 'floz', 'Fluid Ounce (US)', 'fl oz', 0.0295735295625),
      linearUnit('volume', 'cup', 'Cup (US)', 'cup', 0.2365882365),
      linearUnit('volume', 'pt', 'Pint (US)', 'pt', 0.473176473),
      linearUnit('volume', 'qt', 'Quart (US)', 'qt', 0.946352946),
      linearUnit('volume', 'gal', 'Gallon (US)', 'gal', 3.785411784)
    ]
  },
  {
    id: 'temperature',
    label: 'Temperature',
    defaultFrom: 'temperature:f',
    defaultTo: 'temperature:c',
    units: [
      { categoryId: 'temperature', id: 'temperature:c', label: 'Celsius', abbr: '°C', toBase: (v) => v, fromBase: (b) => b },
      { categoryId: 'temperature', id: 'temperature:f', label: 'Fahrenheit', abbr: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (b) => (b * 9) / 5 + 32 },
      { categoryId: 'temperature', id: 'temperature:k', label: 'Kelvin', abbr: 'K', toBase: (v) => v - 273.15, fromBase: (b) => b + 273.15 }
    ]
  },
  {
    id: 'speed',
    label: 'Speed',
    defaultFrom: 'speed:mph',
    defaultTo: 'speed:kmh',
    units: [
      linearUnit('speed', 'ms', 'Meters / sec', 'm/s', 1),
      linearUnit('speed', 'kmh', 'Kilometers / hr', 'km/h', 1 / 3.6),
      linearUnit('speed', 'mph', 'Miles / hr', 'mph', 0.44704),
      linearUnit('speed', 'kn', 'Knots', 'kn', 0.514444)
    ]
  },
  {
    id: 'area',
    label: 'Area',
    defaultFrom: 'area:ac',
    defaultTo: 'area:m2',
    units: [
      linearUnit('area', 'm2', 'Square Meter', 'm²', 1),
      linearUnit('area', 'km2', 'Square Kilometer', 'km²', 1_000_000),
      linearUnit('area', 'ft2', 'Square Foot', 'ft²', 0.09290304),
      linearUnit('area', 'mi2', 'Square Mile', 'mi²', 2_589_988.110336),
      linearUnit('area', 'ac', 'Acre', 'ac', 4046.8564224),
      linearUnit('area', 'ha', 'Hectare', 'ha', 10000)
    ]
  },
  {
    id: 'data',
    label: 'Data',
    defaultFrom: 'data:gb',
    defaultTo: 'data:mb',
    units: [
      linearUnit('data', 'b', 'Byte', 'B', 1),
      linearUnit('data', 'kb', 'Kilobyte', 'KB', 1024),
      linearUnit('data', 'mb', 'Megabyte', 'MB', 1024 ** 2),
      linearUnit('data', 'gb', 'Gigabyte', 'GB', 1024 ** 3),
      linearUnit('data', 'tb', 'Terabyte', 'TB', 1024 ** 4)
    ]
  }
];

@Component({
  selector: 'app-conversions',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './conversions.component.html',
  styleUrl: './conversions.component.scss'
})
export class ConversionsComponent {
  readonly categories = CATEGORIES;
  private readonly unitMap = new Map<string, UnitDef>(
    CATEGORIES.flatMap((c) => c.units).map((u) => [u.id, u])
  );

  fromUnitId = CATEGORIES[0].defaultFrom;
  toUnitId = CATEGORIES[0].defaultTo;
  fromValue = '1';
  toValue = '';

  private initialized = false;

  constructor(private achievements: AchievementsService) {
    this.convert();
    this.initialized = true;
  }

  get compatibleToUnits(): UnitDef[] {
    const fromU = this.unitMap.get(this.fromUnitId);
    const cat = CATEGORIES.find((c) => c.id === fromU?.categoryId) ?? CATEGORIES[0];
    return cat.units;
  }

  onFromUnitChange(): void {
    const fromU = this.unitMap.get(this.fromUnitId);
    const toU = this.unitMap.get(this.toUnitId);
    if (!fromU) return;

    if (!toU || toU.categoryId !== fromU.categoryId) {
      const cat = CATEGORIES.find((c) => c.id === fromU.categoryId);
      if (cat) {
        this.toUnitId = cat.defaultTo !== fromU.id ? cat.defaultTo : cat.defaultFrom;
      }
    }
    this.toValue = '';
  }

  onToUnitChange(): void {
    this.toValue = '';
  }

  convert(): void {
    const num = Number(this.fromValue.trim());
    if (this.fromValue.trim() === '' || Number.isNaN(num)) {
      this.toValue = 'Invalid input';
      return;
    }

    const fromU = this.unitMap.get(this.fromUnitId);
    const toU = this.unitMap.get(this.toUnitId);
    if (!fromU || !toU) return;

    const base = fromU.toBase(num);
    this.toValue = this.formatNumber(toU.fromBase(base));
    if (this.initialized) {
      this.achievements.trackEvent('alchemist');
    }
  }

  private formatNumber(val: number): string {
    if (!Number.isFinite(val)) return '—';
    if (Math.abs(val) === 0) return '0';
    if (Math.abs(val) >= 1e9 || (Math.abs(val) > 0 && Math.abs(val) < 1e-6)) {
      return val.toExponential(4);
    }
    return Number(val.toPrecision(7)).toString();
  }
}
