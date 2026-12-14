// @ts-nocheck
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import am5themes_ResponsiveMax from '@amcharts/amcharts5/themes/ResponsiveMax';

@Component({
  selector: 'app-mars-landing-sites',
  standalone: true,
  imports: [],
  template: `<div #chartDiv style="width: 100%; height: calc(100dvh - var(--header-offset)); overflow: hidden; background-color: #101318;"></div>`
})
export class MarsLandingSitesComponent implements AfterViewInit, OnDestroy {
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
      minZoomLevel: 0.5,
      rotationY: -15
    }));

    let spin = chart.animate({ key: 'rotationX', from: 0, to: 360, duration: 120000, loops: Infinity });

    function hoverable(circle) {
      circle.states.create('hover', { scale: 1.4 });
      circle.events.on('pointerover', function() { spin.pause(); });
      circle.events.on('pointerout', function() { spin.play(); });
      circle.events.on('focus', function() { spin.pause(); });
      circle.events.on('blur', function() { spin.play(); });
      return circle;
    }

    chart.series.push(am5map.MapRasterSeries.new(root, {
      src: 'https://cdn.amcharts.com/lib/5/geodata/images/mars2048.jpg'
    }));

    let graticuleSeries = chart.series.push(am5map.GraticuleSeries.new(root, {
      step: 15
    }));

    graticuleSeries.mapLines.template.setAll({
      stroke: am5.color(0xffffff),
      strokeOpacity: 0.1
    });

    let sites = [
      { name: 'Viking 1', type: 'Lander', place: 'Chryse Planitia', date: 'July 20, 1976', latitude: 22.27, longitude: -47.95 },
      { name: 'Viking 2', type: 'Lander', place: 'Utopia Planitia', date: 'September 3, 1976', latitude: 47.64, longitude: 134.29 },
      { name: 'Pathfinder', type: 'Lander and rover', place: 'Ares Vallis', date: 'July 4, 1997', latitude: 19.13, longitude: -33.22 },
      { name: 'Spirit', type: 'Rover', place: 'Gusev crater', date: 'January 4, 2004', latitude: -14.57, longitude: 175.47 },
      { name: 'Opportunity', type: 'Rover', place: 'Meridiani Planum', date: 'January 25, 2004', latitude: -1.95, longitude: -5.53 },
      { name: 'Phoenix', type: 'Lander', place: 'Vastitas Borealis', date: 'May 25, 2008', latitude: 68.22, longitude: -125.75 },
      { name: 'Curiosity', type: 'Rover', place: 'Gale crater', date: 'August 6, 2012', latitude: -4.59, longitude: 137.44 },
      { name: 'InSight', type: 'Lander', place: 'Elysium Planitia', date: 'November 26, 2018', latitude: 4.5, longitude: 135.62 },
      { name: 'Perseverance', type: 'Rover', place: 'Jezero crater', date: 'February 18, 2021', latitude: 18.44, longitude: 77.45 },
      { name: 'Zhurong', type: 'Rover', place: 'Utopia Planitia', date: 'May 15, 2021', latitude: 25.07, longitude: 109.93 }
    ];

    let siteSeries = chart.series.push(am5map.MapPointSeries.new(root, {
      latitudeField: 'latitude',
      longitudeField: 'longitude'
    }));

    siteSeries.bullets.push(function() {
      return am5.Bullet.new(root, {
        sprite: hoverable(am5.Circle.new(root, {
          radius: 6,
          fill: am5.color(0xff6b35),
          stroke: am5.color(0xffffff),
          strokeWidth: 2,
          tooltipText: '[bold]{name}[/] ({type})\n{place}\nLanded {date}',
          tooltipY: 0,
          cursorOverStyle: 'pointer',
          focusable: true,
          focusableGroup: 'landing sites',
          hoverOnFocus: true,
          ariaLabel: '{name} ({type}): {place}, landed {date}'
        }))
      });
    });

    siteSeries.data.setAll(sites);

    let labelSeries = chart.series.push(am5map.MapPointSeries.new(root, {
      latitudeField: 'latitude',
      longitudeField: 'longitude'
    }));

    labelSeries.bullets.push(function() {
      return am5.Bullet.new(root, {
        sprite: am5.Label.new(root, {
          text: '{name}',
          populateText: true,
          fill: am5.color(0xffffff),
          fontSize: '0.8em',
          fontWeight: '600',
          centerX: am5.p50,
          centerY: 0,
          dy: 8,
          paddingTop: 0,
          interactive: false
        })
      });
    });

    labelSeries.data.setAll(sites);

    let fictionSeries = chart.series.push(am5map.MapPointSeries.new(root, {
      latitudeField: 'latitude',
      longitudeField: 'longitude'
    }));

    fictionSeries.bullets.push(function() {
      let container = am5.Container.new(root, {});
      container.children.push(hoverable(am5.Circle.new(root, {
        radius: 6,
        fill: am5.color(0x2ec4b6),
        stroke: am5.color(0xffffff),
        strokeWidth: 2,
        strokeDasharray: [2, 2],
        tooltipText: '[bold]{name}[/] (fictional)\n{story}\nFrom the novel The Martian (Andy Weir, 2011)',
        tooltipY: 0,
        cursorOverStyle: 'pointer',
        focusable: true,
        focusableGroup: 'fictional sites',
        hoverOnFocus: true,
        ariaLabel: '{name}, fictional: {story}, from the novel The Martian'
      })));
      container.children.push(am5.Label.new(root, {
        text: '{name} (fictional)',
        populateText: true,
        fill: am5.color(0x7fe3da),
        fontSize: '0.8em',
        fontWeight: '600',
        fontStyle: 'italic',
        centerX: am5.p50,
        centerY: 0,
        dy: 8,
        paddingTop: 0
      }));
      return am5.Bullet.new(root, { sprite: container });
    });

    fictionSeries.data.setAll([
      { name: 'Ares 3', story: 'Acidalia Planitia: the Hab where Mark Watney is left behind', latitude: 31.3, longitude: -28.7 },
      { name: 'Ares 4', story: 'Schiaparelli crater: the ascent vehicle he drives 3,200 km to', latitude: -3.96, longitude: 15.2 }
    ]);

    let zoomControl = chart.set('zoomControl', am5map.ZoomControl.new(root, {
      x: 0,
      centerX: 0,
      dx: 10
    }));
    zoomControl.homeButton.set('visible', true);

    chart.children.push(am5.Label.new(root, {
      text: 'Imagery: USGS Astrogeology Science Center; NASA Ames Research Center',
      fontSize: 11,
      fill: am5.color(0xffffff),
      fillOpacity: 0.6,
      maxWidth: 190,
      oversizedBehavior: 'wrap',
      textAlign: 'right',
      x: am5.p100,
      centerX: am5.p100,
      y: am5.p100,
      centerY: am5.p100,
      dx: -10,
      dy: -10
    }));

    chart.setAll({
      focusable: true,
      ariaLabel: 'Mars as a slowly turning globe, with the ten landers and rovers that worked there and two fictional sites from the novel The Martian. Tab to the landing sites, then move between them with the up and down arrow keys'
    });

    chart.appear(1000, 100);
  }

  ngOnDestroy(): void {
    this.root?.dispose();
  }
}
