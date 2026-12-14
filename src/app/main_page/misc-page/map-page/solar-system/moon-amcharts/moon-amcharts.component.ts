// @ts-nocheck
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import am5themes_ResponsiveMax from '@amcharts/amcharts5/themes/ResponsiveMax';

@Component({
  selector: 'app-rotating-moon',
  standalone: true,
  imports: [],
  template: `<div #chartDiv style="width: 100%; height: calc(100dvh - var(--header-offset)); overflow: hidden; background-color: #101318;"></div>`
})
export class RotatingMoonComponent implements AfterViewInit, OnDestroy {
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

    let chart = root.container.children.push(am5map.MapChart.new(root, {
      projection: am5map.geoOrthographic(),
      panX: 'rotateX',
      panY: 'rotateY',
      minZoomLevel: 0.5
    }));

    let spin = chart.animate({ key: 'rotationX', from: 0, to: 360, duration: 120000, loops: Infinity });

    chart.series.push(am5map.MapRasterSeries.new(root, {
      src: 'https://cdn.amcharts.com/lib/5/geodata/images/moon2048.jpg'
    }));

    let graticuleSeries = chart.series.push(am5map.GraticuleSeries.new(root, {
      step: 15
    }));

    graticuleSeries.mapLines.template.setAll({
      stroke: am5.color(0xffffff),
      strokeOpacity: 0.08
    });

    let pointSeries = chart.series.push(am5map.MapPointSeries.new(root, {
      latitudeField: 'latitude',
      longitudeField: 'longitude',
      surfaceBullets: true
    }));

    pointSeries.bullets.push(function() {
      let container = am5.Container.new(root, {});

      let circle = container.children.push(am5.Circle.new(root, {
        radius: 10,
        fill: am5.color(0xff6b35),
        stroke: am5.color(0xffffff),
        strokeWidth: 2,
        tooltipText: '[bold]{mission}[/]\n{site}\n{date}',
        tooltipY: 0,
        cursorOverStyle: 'pointer',
        focusable: true,
        focusableGroup: 'landing sites',
        hoverOnFocus: true,
        ariaLabel: '{mission}: {site}, {date}'
      }));

      circle.states.create('hover', { scale: 1.3 });
      circle.events.on('pointerover', function() { spin.pause(); });
      circle.events.on('pointerout', function() { spin.play(); });
      circle.events.on('focus', function() { spin.pause(); });
      circle.events.on('blur', function() { spin.play(); });

      container.children.push(am5.Label.new(root, {
        text: '{number}',
        populateText: true,
        centerX: am5.p50,
        centerY: am5.p50,
        fontSize: 10,
        fontWeight: '700',
        fill: am5.color(0xffffff)
      }));

      return am5.Bullet.new(root, {
        sprite: container
      });
    });

    pointSeries.data.setAll([
      { mission: 'Apollo 11', number: '11', site: 'Sea of Tranquility', date: 'July 20, 1969', latitude: 0.674, longitude: 23.473 },
      { mission: 'Apollo 12', number: '12', site: 'Ocean of Storms', date: 'November 19, 1969', latitude: -3.012, longitude: -23.422 },
      { mission: 'Apollo 14', number: '14', site: 'Fra Mauro highlands', date: 'February 5, 1971', latitude: -3.645, longitude: -17.471 },
      { mission: 'Apollo 15', number: '15', site: 'Hadley–Apennine', date: 'July 30, 1971', latitude: 26.132, longitude: 3.634 },
      { mission: 'Apollo 16', number: '16', site: 'Descartes Highlands', date: 'April 21, 1972', latitude: -8.973, longitude: 15.5 },
      { mission: 'Apollo 17', number: '17', site: 'Taurus–Littrow valley', date: 'December 11, 1972', latitude: 20.191, longitude: 30.772 }
    ]);

    let zoomControl = chart.set('zoomControl', am5map.ZoomControl.new(root, {
      x: 0,
      centerX: 0,
      dx: 10
    }));
    zoomControl.homeButton.set('visible', true);

    chart.children.push(am5.Label.new(root, {
      text: "Imagery: NASA's Scientific Visualization Studio",
      fontSize: 12,
      fill: am5.color(0xffffff),
      fillOpacity: 0.6,
      x: am5.p100,
      centerX: am5.p100,
      dx: -10,
      y: 10
    }));

    chart.setAll({
      focusable: true,
      ariaLabel: 'The Moon as a slowly turning globe, with the six Apollo landing sites. Tab to the landing sites, then move between them with the up and down arrow keys'
    });

    chart.appear(1000, 100);
  }

  ngOnDestroy(): void {
    this.root?.dispose();
  }
}
