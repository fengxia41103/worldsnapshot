`world.topo.json` is `custom/world.topo.json` from the Highcharts Map Collection 2.3.3
(https://code.highcharts.com/mapdata/), based on Natural Earth. It is vendored so the app does
not download the 132 MB `@highcharts/map-collection` package or depend on a CDN at runtime.
Shapes are keyed by `iso-a3`, which matches World Bank `countryiso3code`.
