// @ts-nocheck
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import am5themes_ResponsiveMax from '@amcharts/amcharts5/themes/ResponsiveMax';

@Component({
  selector: 'app-saturn-and-its-rings',
  standalone: true,
  imports: [],
  template: `<div #chartDiv style="width: 100%; height: calc(100dvh - var(--header-offset)); overflow: hidden; background-color: #101318;"></div>`
})
export class SaturnAndItsRingsComponent implements AfterViewInit, OnDestroy {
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
    let SATURN = 60268;
    function height(km) { return (km / SATURN - 1) * GLOBE; }

    let chart = root.container.children.push(am5map.MapChart.new(root, {
      projection: am5map.geoOrthographic(),
      panX: 'rotateX',
      panY: 'rotateY',
      rotationY: -18.5,
      rotationZ: -20,
      homeZoomLevel: 0.42,
      minZoomLevel: 0.42,
      zoomLevel: 0.42,
      autoHome: true
    }));

    let DAY = 30000;
    let HOUR = DAY / 10.66;

    let planetSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {}));
    planetSeries.mapPolygons.template.setAll({
      strokeOpacity: 0,
      tooltipText: '{name}',
      templateField: 'polygonSettings'
    });

    function tone(t) {
      return am5.Color.interpolate(t, am5.color(0xf3e6c4), am5.color(0xb48a55));
    }

    let planet = [
      { geometry: am5map.getGeoRectangle(90, 180, -90, -180), name: 'Saturn\n120,536 km across at the equator', polygonSettings: { fill: tone(0.15) } }
    ];
    [
      [8, 22, 0.75], [-8, -24, 0.8], [26, 32, 0.4], [-28, -33, 0.45], [36, 42, 0.55], [-38, -44, 0.5],
      [46, 52, 0.45], [-48, -55, 0.4], [58, 90, 0.6], [-60, -90, 0.6]
    ].forEach(function(band) {
      planet.push({
        geometry: am5map.getGeoRectangle(Math.max(band[0], band[1]), 180, Math.min(band[0], band[1]), -180),
        name: 'Saturn\n120,536 km across at the equator',
        polygonSettings: { fill: tone(band[2]) }
      });
    });
    planetSeries.data.setAll(planet);

    let stormSeries = chart.series.push(am5map.MapPointSeries.new(root, {
      latitudeField: 'latitude',
      longitudeField: 'longitude',
      surfaceBullets: true
    }));
    stormSeries.bullets.push(function() {
      return am5.Bullet.new(root, {
        sprite: am5.Circle.new(root, {
          interactive: false,
          templateField: 'stormSettings'
        })
      });
    });
    let animations = [];
    let stormsData = [[150, 40, 9, 0.05], [-60, -17, 6, 0.95], [40, 34, 4, 0.1], [100, 34, 4, 0.1], [-120, 15, 4, 0.2]];
    stormSeries.data.setAll(stormsData.map(function(storm) {
      return {
        longitude: storm[0],
        latitude: storm[1],
        stormSettings: {
          radius: storm[2],
          fill: tone(storm[3])
        }
      };
    }));
    stormSeries.dataItems.forEach((dataItem, i) => {
      animations.push(
        dataItem.animate({
          key: 'longitude',
          from: stormsData[i][0],
          to: stormsData[i][0] + 360,
          duration: DAY,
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

    let ringSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    ringSeries.mapLines.template.setAll({
      stroke: am5.color(0xe9dcc0),
      strokeWidth: 3,
      altitude: 0,
      tooltipText: '[bold]{ring}[/]\n{span}',
      templateField: 'lineSettings'
    });

    function circle(km) {
      let coordinates = [];
      for (var longitude = -180; longitude <= 180; longitude += 5) {
        coordinates.push([longitude, 0, height(km)]);
      }
      return { type: 'LineString', coordinates: coordinates };
    }

    let RINGS = [
      { name: 'C ring', from: 74658, to: 91975, density: 0.12 },
      { name: 'B ring', from: 91975, to: 117507, density: 0.85 },
      { name: 'Cassini Division', from: 117507, to: 122053, density: 0.05 },
      { name: 'A ring', from: 122053, to: 136774, density: 0.5 }
    ];
    let rings = [];
    RINGS.forEach(function(ring) {
      let lines = Math.max(2, Math.round((ring.to - ring.from) / 1800));
      for (var i = 0; i < lines; i++) {
        rings.push({
          geometry: circle(ring.from + (ring.to - ring.from) * (i + 0.5) / lines),
          ring: ring.name,
          span: Math.round(ring.from / 1000) + ',000 to ' + Math.round(ring.to / 1000) + ',000 km from Saturn\'s center',
          lineSettings: {
            strokeOpacity: 0.15 + 0.75 * ring.density,
            focusable: i == Math.floor(lines / 2)
          }
        });
      }
    });
    ringSeries.data.setAll(rings);

    let MOONS = [
      { name: 'Mimas', distance: 185539, period: 22.6, radius: 198, longitude: 150 },
      { name: 'Enceladus', distance: 237948, period: 32.9, radius: 252, longitude: -60 },
      { name: 'Tethys', distance: 294619, period: 45.3, radius: 531, longitude: -125 },
      { name: 'Dione', distance: 377396, period: 65.7, radius: 561, longitude: 50 },
      { name: 'Rhea', distance: 527108, period: 108.4, radius: 764, longitude: 120 },
      { name: 'Titan', distance: 1221870, period: 382.7, radius: 2575, longitude: -28 }
    ];
    function shown(km) {
      let r = km / SATURN;
      return r <= 2.45 ? r : 2.45 + 0.5 * Math.log(r / 2.45);
    }

    let orbitSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    orbitSeries.mapLines.template.setAll({
      stroke: am5.color(0xffffff),
      strokeOpacity: 0.15,
      strokeDasharray: [2, 3],
      altitude: 0,
      interactive: false
    });
    orbitSeries.data.setAll(MOONS.map(function(moon) {
      return { geometry: circle(shown(moon.distance) * SATURN) };
    }));

    let moonSeries = chart.series.push(am5map.MapPointSeries.new(root, {
      latitudeField: 'latitude',
      longitudeField: 'longitude',
      altitudeField: 'altitude'
    }));
    moonSeries.bullets.push(function() {
      let circle = am5.Circle.new(root, {
        fill: am5.color(0xf4f0e8),
        tooltipText: '[bold]{name}[/]\n{across} km across\n{km} km from Saturn\'s center',
        tooltipY: 0,
        templateField: 'circleSettings',
        focusable: true,
        focusableGroup: 'moons',
        hoverOnFocus: true,
        ariaLabel: '{name}: {across} km across, {km} km from Saturn\'s center'
      });
      circle.states.create('hover', { scale: 1.5 });
      circle.events.on('pointerover', function() {
        animations.forEach((a) => a.pause());
      });
      circle.events.on('pointerout', function() {
        animations.forEach((a) => a.play());
      });
      return am5.Bullet.new(root, { sprite: circle });
    });
    moonSeries.data.setAll(MOONS.map(function(moon) {
      return {
        name: moon.name,
        km: moon.distance.toLocaleString('en-US'),
        across: (moon.radius * 2).toLocaleString('en-US'),
        longitude: moon.longitude,
        latitude: 0,
        altitude: height(shown(moon.distance) * SATURN),
        circleSettings: {
          radius: Math.max(2, 8 * Math.sqrt(moon.radius / 2575))
        }
      };
    }));
    moonSeries.dataItems.forEach((dataItem, i) => {
      let moon = MOONS[i];
      animations.push(
        dataItem.animate({
          key: 'longitude',
          from: moon.longitude,
          to: moon.longitude + 360,
          duration: Math.round(moon.period * HOUR),
          loops: Infinity
        })
      );
    });

    chart.setAll({
      focusable: true,
      ariaLabel: 'Saturn, 120,536 km across at the equator, as a spinning globe with its main rings and its six largest moons going round it. Tab to the rings or the moons, then move between them with the up and down arrow keys'
    });
    ringSeries.mapLines.template.setAll({
      focusableGroup: 'rings',
      hoverOnFocus: true,
      ariaLabel: '{ring}: {span}'
    });
  }

  ngOnDestroy(): void {
    this.root?.dispose();
  }
}
