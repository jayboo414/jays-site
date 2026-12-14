// @ts-nocheck
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import am5themes_ResponsiveMax from '@amcharts/amcharts5/themes/ResponsiveMax';

@Component({
  selector: 'app-jupiter-and-its-moons',
  standalone: true,
  imports: [],
  template: `<div #chartDiv style="width: 100%; height: calc(100dvh - var(--header-offset)); overflow: hidden; background-color: #101318;"></div>`
})
export class JupiterAndItsMoonsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartDiv') chartDiv!: ElementRef<HTMLDivElement>;
  private root?: am5.Root;

  ngAfterViewInit(): void {
    const root = am5.Root.new(this.chartDiv.nativeElement);
    this.root = root;

    root.setThemes([
      am5themes_Animated.new(root),
      am5themes_ResponsiveMax.new(root)
    ]);

    root.interfaceColors.setAll({
      primaryButton: am5.color(0x2a3042),
      primaryButtonHover: am5.color(0x3a4259),
      primaryButtonDown: am5.color(0x485170),
      primaryButtonActive: am5.color(0x485170),
      primaryButtonStroke: am5.color(0x4a5370),
      primaryButtonText: am5.color(0xe6e8f0),
      primaryButtonDisabled: am5.color(0x1c2030),
      primaryButtonTextDisabled: am5.color(0x5c6278)
    });

    let GLOBE = 6371008.8;
    let JUPITER = 71492;

    let DAY_HOURS = 9.925;
    let DAY = 30000;
    let HOUR = DAY / DAY_HOURS;

    let chart = root.container.children.push(am5map.MapChart.new(root, {
      projection: am5map.geoOrthographic(),
      panX: 'none',
      panY: 'rotateY',
      rotationY: -12,
      rotationZ: -3,
      homeZoomLevel: 0.45,
      minZoomLevel: 0.45,
      zoomLevel: 0.45,
      autoHome: true
    }));

    let spin = chart.animate({ key: 'rotationX', from: 0, to: 360, duration: DAY, loops: Infinity });

    chart.series.push(am5map.MapRasterSeries.new(root, {
      src: 'https://cdn.amcharts.com/lib/5/geodata/images/jupiter2048.jpg'
    }));

    let MOONS = [
      { name: 'Io', distance: 421700, period: 42.46, radius: 1821.6, color: 0xe6cf6e, start: 40 },
      { name: 'Europa', distance: 671034, period: 85.23, radius: 1560.8, color: 0xece4d4, start: 160 },
      { name: 'Ganymede', distance: 1070412, period: 171.71, radius: 2634.1, color: 0xb6a68e, start: -70 },
      { name: 'Callisto', distance: 1882709, period: 400.54, radius: 2410.3, color: 0x8d7f6b, start: -150 }
    ];
    function shown(km) { return 1 + 0.65 * Math.log(km / JUPITER); }
    function height(km) { return (shown(km) - 1) * GLOBE; }

    function orbit(km) {
      let coordinates = [];
      for (var longitude = -180; longitude <= 180; longitude += 5) {
        coordinates.push([longitude, 0, height(km)]);
      }
      return { type: 'LineString', coordinates: coordinates };
    }

    let animations = [spin];
    let orbitSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    orbitSeries.mapLines.template.setAll({
      stroke: am5.color(0xffffff),
      strokeOpacity: 0.06,
      altitude: 0,
      interactive: false
    });
    orbitSeries.data.setAll(MOONS.map(function(moon) {
      return { geometry: orbit(moon.distance) };
    }));

    let moonSeries = chart.series.push(am5map.MapPointSeries.new(root, {
      latitudeField: 'latitude',
      longitudeField: 'longitude',
      altitudeField: 'altitude'
    }));
    moonSeries.bullets.push(function() {
      let circle = am5.Circle.new(root, {
        tooltipText: '[bold]{name}[/]\n{across} km across\n{km} km from Jupiter\'s center\nOnce round in {days} days',
        tooltipY: 0,
        templateField: 'circleSettings',
        focusable: true,
        focusableGroup: 'moons',
        hoverOnFocus: true,
        ariaLabel: "{name}: {across} km across, {km} km from Jupiter's center, once round in {days} days"
      });
      circle.states.create('hover', { scale: 1.4 });
      circle.events.on('pointerover', function() { animations.forEach((a) => a.pause()); });
      circle.events.on('pointerout', function() { animations.forEach((a) => a.play()); });
      return am5.Bullet.new(root, { sprite: circle });
    });
    moonSeries.data.setAll(MOONS.map(function(moon) {
      let lap = 1 / (1 / DAY_HOURS - 1 / moon.period);
      return {
        name: moon.name,
        across: Math.round(moon.radius * 2).toLocaleString('en-US'),
        km: moon.distance.toLocaleString('en-US'),
        days: (moon.period / 24).toFixed(1),
        longitude: moon.start,
        latitude: 0,
        altitude: height(moon.distance),
        circleSettings: {
          radius: 8 * Math.sqrt(moon.radius / 2634.1),
          fill: am5.color(moon.color)
        }
      };
    }));

    moonSeries.dataItems.forEach((dataItem, i) => {
      let moon = MOONS[i];
      let lap = 1 / (1 / DAY_HOURS - 1 / moon.period);
      animations.push(
        dataItem.animate({
          key: 'longitude',
          from: moon.start,
          to: moon.start - 360,
          duration: Math.round(lap * HOUR),
          loops: Infinity
        })
      );
    });

    let zoomControl = chart.set('zoomControl', am5map.ZoomControl.new(root, {
      x: 0,
      centerX: 0,
      dx: 10
    }));
    zoomControl.homeButton.set('visible', true);

    chart.children.push(am5.Label.new(root, {
      text: 'Imagery: NASA/JPL/Space Science Institute',
      fontSize: 11,
      fill: am5.color(0xffffff),
      fillOpacity: 0.6,
      x: am5.p100,
      centerX: am5.p100,
      y: am5.p100,
      centerY: am5.p100,
      dx: -10,
      dy: -10
    }));

    chart.setAll({
      focusable: true,
      ariaLabel: 'Jupiter as a spinning globe, with its four largest moons going round it at their real relative speeds. Tab to the moons, then move between them with the up and down arrow keys'
    });
  }

  ngOnDestroy(): void {
    this.root?.dispose();
  }
}
