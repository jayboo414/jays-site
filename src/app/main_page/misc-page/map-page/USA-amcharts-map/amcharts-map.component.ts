import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import am5geodata_usaLow from '@amcharts/amcharts5-geodata/usaLow';
import am5geodata_usaCountiesLow from '@amcharts/amcharts5-geodata/region/usa/usaCountiesLow';

@Component({
  selector: 'app-amcharts-map',
  standalone: true,
  imports: [],
  templateUrl: './amcharts-map.component.html',
  styleUrl: './amcharts-map.component.scss'
})
export class AmchartsMapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartDiv') chartDiv!: ElementRef<HTMLDivElement>;

  selectedState: string | null = null;
  hasClickedState = false;
  private root?: am5.Root;
  private chart?: am5map.MapChart;
  private stateSeries?: am5map.MapPolygonSeries;
  private countySeries?: am5map.MapPolygonSeries;

  ngAfterViewInit(): void {
    const root = am5.Root.new(this.chartDiv.nativeElement);
    this.root = root;

    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(
      am5map.MapChart.new(root, {
        panX: 'translateX',
        panY: 'translateY',
        projection: am5map.geoAlbersUsa()
      })
    );
    this.chart = chart;

    chart.set('zoomControl', am5map.ZoomControl.new(root, {}));

    const stateSeries = chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        geoJSON: am5geodata_usaLow
      })
    );
    this.stateSeries = stateSeries;

    stateSeries.mapPolygons.template.setAll({
      tooltipText: '{name}',
      interactive: true,
      fill: am5.color(0x8e1c98),
      stroke: am5.color(0xffffff),
      strokeWidth: 1.5
    });

    stateSeries.mapPolygons.template.states.create('hover', {
      fill: am5.color(0xae2206)
    });

    const countySeries = chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        visible: false
      })
    );
    this.countySeries = countySeries;

    countySeries.mapPolygons.template.setAll({
      tooltipText: '{name}',
      interactive: true,
      fill: am5.color(0x871fc3),
      stroke: am5.color(0xffffff),
      strokeWidth: 1
    });

    countySeries.mapPolygons.template.states.create('hover', {
      fill: am5.color(0xae2206)
    });

    stateSeries.mapPolygons.template.events.on('click', (ev) => {
      const dataItem = ev.target.dataItem;
      if (!dataItem) {
        return;
      }
      const dataContext = dataItem.dataContext as { id?: string; name?: string };
      if (!dataContext?.id) {
        return;
      }

      this.selectedState = dataContext.name ?? dataContext.id;
      this.hasClickedState = true;
      const stateCode = dataContext.id.replace('US-', '').toUpperCase();

      stateSeries.zoomToDataItem(dataItem as am5.DataItem<am5map.IMapPolygonSeriesDataItem>);

      const features = am5geodata_usaCountiesLow.features.filter(
        (f) => (f.properties as { STATE?: string })?.STATE === stateCode
      );
      if (features.length > 0) {
        countySeries.set('geoJSON', {
          type: 'FeatureCollection',
          features
        });
        countySeries.show();
        stateSeries.hide();
      }
    });
  }

  backToUSA(): void {
    this.selectedState = null;
    this.countySeries?.hide();
    this.stateSeries?.show();
    this.chart?.goHome();
  }

  ngOnDestroy(): void {
    this.root?.dispose();
  }
}
