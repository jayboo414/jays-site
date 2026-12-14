// @ts-nocheck
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5geodata_worldLow from '@amcharts/amcharts5-geodata/worldLow';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import am5themes_ResponsiveMax from '@amcharts/amcharts5/themes/ResponsiveMax';
import am5themes_Adaptive from '@amcharts/amcharts5/themes/Adaptive';

@Component({
  selector: 'app-rotating-globe',
  standalone: true,
  imports: [],
  template: `<div #chartDiv style="width: 100%; height: calc(100dvh - var(--header-offset)); overflow: hidden;"></div>`
})
export class RotatingGlobeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartDiv') chartDiv!: ElementRef<HTMLDivElement>;
  private root?: am5.Root;

  ngAfterViewInit(): void {
    const root = am5.Root.new(this.chartDiv.nativeElement);
    this.root = root;

    let responsive = am5themes_ResponsiveMax.new(root);
    root.setThemes([
      am5themes_Animated.new(root),
      am5themes_Adaptive.new(root, { baseColor: 0x4150a0, baseColor2: 0xf0825a, count: 10, mapShade: true, keepContrast: true }),
      responsive
    ]);

    let chart = root.container.children.push(am5map.MapChart.new(root, {
      autoHome: true,
      panX: 'rotateX',
      panY: 'rotateY',
      projection: am5map.geoOrthographic(),
      boxZoom: 'shift',
      minZoomLevel: 0.5,
      zoomLevel: 0.95,
      homeZoomLevel: 0.95,
      animationDuration: 800,
      background: am5.Rectangle.new(root, {
        fill: am5.color(0x101318),
        fillOpacity: 0
      })
    }));

    let backgroundSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {}));
    backgroundSeries.mapPolygons.template.setAll({
      fill: root.interfaceColors.get('alternativeBackground'),
      fillOpacity: 0.05,
      strokeOpacity: 0
    });
    backgroundSeries.data.push({
      geometry: am5map.getGeoRectangle(90, 180, -90, -180)
    });

    let satelliteSeries = chart.series.push(am5map.MapRasterSeries.new(root, {
      src: 'https://cdn.amcharts.com/lib/5/geodata/images/earthDay2048.jpg',
      affectsBounds: false
    }));

    let graticuleSeries = chart.series.push(am5map.GraticuleSeries.new(root, {}));
    graticuleSeries.mapLines.template.setAll({ strokeOpacity: 0.08, stroke: root.interfaceColors.get('alternativeBackground') });

    let polygonSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {
      geoJSON: am5geodata_worldLow
    }));

    polygonSeries.mapPolygons.template.setAll({
      tooltipText: '{name}',
      interactive: true,
      strokeWidth: 0.5
    });

    polygonSeries.mapPolygons.template.states.create('hover', {
      fill: root.interfaceColors.get('primaryButtonHover'),
      fillOpacity: 1
    });

    polygonSeries.mapPolygons.template.states.create('active', {
      fill: root.interfaceColors.get('primaryButtonActive'),
      fillOpacity: 1
    });

    let credit = chart.children.push(am5.Label.new(root, {
      text: 'Imagery: NASA Earth Observatory',
      fontSize: 12,
      fill: am5.color(0xffffff),
      fillOpacity: 0.6,
      x: am5.p100,
      centerX: am5.p100,
      dx: -10,
      y: 10
    }));

    responsive.addRule({
      relevant: function (width) { return width < 600; },
      applying: function () {
        credit.setAll({
          x: 0, centerX: 0, dx: 10,
          y: am5.p100, centerY: am5.p100, dy: -10,
          fontSize: 10,
          maxWidth: 100, oversizedBehavior: 'wrap'
        });
      },
      removing: function () {
        credit.setAll({
          x: am5.p100, centerX: am5.p100, dx: -10,
          y: 10, centerY: 0, dy: 0,
          fontSize: 12,
          maxWidth: undefined, oversizedBehavior: 'none'
        });
      }
    });

    let landTemplate = polygonSeries.mapPolygons.template;
    let landLook = {
      fillOpacity: landTemplate.get('fillOpacity', 1),
      stroke: landTemplate.get('stroke', root.interfaceColors.get('background')),
      strokeOpacity: landTemplate.get('strokeOpacity', 1)
    };

    let outlineLook = { fillOpacity: 0, strokeOpacity: 1, strokeWidth: 2 };
    let hoverState = landTemplate.states.lookup('hover');
    let hoverLook = stateLook(hoverState);
    let activeState = landTemplate.states.lookup('active');
    let activeLook = stateLook(activeState);

    function stateLook(state) {
      return {
        fillOpacity: state.get('fillOpacity', landLook.fillOpacity),
        strokeOpacity: state.get('strokeOpacity', landLook.strokeOpacity),
        strokeWidth: state.get('strokeWidth', landTemplate.get('strokeWidth', 1))
      };
    }

    showSatellite(satelliteSeries.get('visible', true));
    satelliteSeries.on('visible', showSatellite);

    function showSatellite(visible) {
      credit.set('visible', visible);
      chart.get('background').set('fillOpacity', visible ? 1 : 0);
      let look = visible ? { fillOpacity: 0, stroke: am5.color(0xffffff), strokeOpacity: 0.6 } : landLook;
      landTemplate.setAll(look);
      hoverState.setAll(visible ? outlineLook : hoverLook);
      activeState.setAll(visible ? outlineLook : activeLook);
      polygonSeries.mapPolygons.each(function (polygon) {
        let defaultState = polygon.states.lookup('default');
        if (defaultState) {
          defaultState.setAll(look);
        }
        polygon.setAll(polygon.get('active') ? (visible ? outlineLook : activeLook) : look);
      });
      graticuleSeries.mapLines.template.set('stroke', visible ? am5.color(0xffffff) : root.interfaceColors.get('alternativeBackground'));
    }

    let nameSeries = chart.series.push(am5map.MapPointSeries.new(root, {
      polygonIdField: 'polygonId',
      visible: false
    }));

    nameSeries.bullets.push(function () {
      return am5.Bullet.new(root, {
        sprite: am5.Label.new(root, {
          text: '{name}',
          populateText: true,
          fontSize: 11,
          fill: am5.color(0xffffff),
          shadowColor: am5.color(0x000000),
          shadowBlur: 3,
          centerX: am5.p50,
          centerY: am5.p50,
          templateField: 'labelSettings'
        })
      });
    });

    function nameFits(name, area, radius) {
      return Math.sqrt(area) * radius >= name.length * 5.5 * 0.8;
    }

    polygonSeries.events.on('datavalidated', function () {
      nameSeries.data.setAll(polygonSeries.dataItems.map(function (dataItem) {
        let name = dataItem.dataContext.name;
        let area = +am5map.getGeoArea(dataItem.get('mapPolygon').get('geometry')).toPrecision(3);
        return {
          polygonId: dataItem.get('id'),
          name: name,
          area: area,
          labelSettings: nameFits(name, area, 250) ? undefined : { forceHidden: true }
        };
      }));
    });

    let rad = Math.PI / 180;
    root.events.on('frameended', function () {
      if (!nameSeries.get('visible')) {
        return;
      }
      let radius = chart.get('projection').scale();
      let midLongitude = -chart.get('rotationX', 0) * rad;
      let midLatitude = -chart.get('rotationY', 0) * rad;
      nameSeries.dataItems.forEach(function (dataItem) {
        let label = dataItem.bullets && dataItem.bullets[0].get('sprite');
        if (label) {
          let longitude = dataItem.get('longitude') * rad;
          let latitude = dataItem.get('latitude') * rad;
          let slant = Math.sin(latitude) * Math.sin(midLatitude) +
            Math.cos(latitude) * Math.cos(midLatitude) * Math.cos(longitude - midLongitude);
          let area = dataItem.dataContext.area * Math.max(0, slant);
          label.set('forceHidden', !nameFits(dataItem.dataContext.name, area, radius));
        }
      });
    });

    let spin = chart.animate({
      key: 'rotationX',
      from: 0,
      to: 360,
      duration: 30000,
      loops: Infinity
    });

    let zoomControl = chart.set('zoomControl', am5map.ZoomControl.new(root, {}));
    zoomControl.homeButton.set('visible', true);
    zoomControl.homeButton.events.on('click', function () {
      spin.stop();
    });

    function showCountry(dataItem) {
      spin.stop();
      let to = -am5map.getGeoCentroid(dataItem.get('mapPolygon').get('geometry')).longitude;
      let rx = chart.get('rotationX', 0);
      chart.set('rotationX', to + ((rx - to) % 360 + 540) % 360 - 180);
      return polygonSeries.zoomToDataItem(dataItem, true);
    }

    let activePolygon;
    polygonSeries.mapPolygons.template.events.on('click', function (ev) {
      let polygon = ev.target;
      let wasActive = polygon.get('active');
      if (activePolygon) {
        activePolygon.set('active', false);
      }
      activePolygon = undefined;
      if (wasActive) {
        chart.goHome();
      } else {
        polygon.set('active', true);
        activePolygon = polygon;
        showCountry(polygon.dataItem);
      }
    });

    polygonSeries.mapPolygons.template.events.on('pointerover', function () {
      if (!spin.stopped) {
        spin.pause();
      }
    });
    polygonSeries.mapPolygons.template.events.on('pointerout', function () {
      if (!spin.stopped) {
        spin.play();
      }
    });

    chart.setAll({
      focusable: true,
      ariaLabel: "Globe of the Earth's countries, turning on its own. Tab to the countries, move between them with the up and down arrow keys, and press Enter to turn the globe to one and zoom in"
    });
    polygonSeries.mapPolygons.template.setAll({
      focusable: true,
      focusableGroup: 'countries',
      hoverOnFocus: true,
      ariaLabel: '{name}'
    });

    let pausedForFocus = false;
    polygonSeries.mapPolygons.template.events.on('focus', function () {
      if (!spin.stopped) {
        spin.pause();
        pausedForFocus = true;
      }
    });
    polygonSeries.mapPolygons.template.events.on('blur', function () {
      if (pausedForFocus && !spin.stopped) {
        spin.play();
      }
      pausedForFocus = false;
    });

    chart.appear(1000, 100);
  }

  ngOnDestroy(): void {
    this.root?.dispose();
  }
}
