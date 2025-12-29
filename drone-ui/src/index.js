import {
  Viewer,
  Cartesian3,
  Math,
  Terrain,
  createOsmBuildingsAsync,
  SampledPositionProperty,
  Cesium3DTileset,
  createWorldTerrainAsync,
  Ion,
  IonResource,
  VelocityOrientationProperty,
  VerticalOrigin,
  JulianDate,
} from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./css/main.css";
import { DroneSim } from "./js/DroneSim";

// CesiumJS has a default access token built in but it's not meant for active use.
// please set your own access token can be found at: https://cesium.com/ion/tokens.

Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlOTU3NzBiNi0yZjk0LTRkM2QtYjhmMS0xZDEzNWVmYmU1MDUiLCJpZCI6MzcyODE3LCJpYXQiOjE3NjY3MTk4OTh9.O3ku5Dx0UPzn0kJX_g4NCIQWZ_VgqLM94kK-nD6npgs";

// Initialize the Cesium Viewer in the HTML element with the `cesiumContainer` ID.
const viewer = new Viewer("cesiumContainer", {
  terrainProvider: await createWorldTerrainAsync(),
  shouldAnimate: true,
  // terrain: Terrain.fromWorldTerrain(),
});

const resources = {
  drone1: await IonResource.fromAssetId(4287695),
  drone2: await IonResource.fromAssetId(4287747),
};

const alpha = new DroneSim(viewer, "Drone Alpha", resources.drone1);
const beta = new DroneSim(viewer, "Drone Beta", resources.drone2);

const startPos = Cartesian3.fromDegrees(105.8542, 21.0285, 150);
let stateAlpha = { lon: 105.8542, lat: 21.0285, alt: 100 };
let stateBeta = { lon: 105.8580, lat: 21.0300, alt: 105 };
alpha.updatePosition(stateAlpha.lon, stateAlpha.lat, stateAlpha.alt);
beta.updatePosition(stateBeta.lon, stateBeta.lat, stateBeta.alt);
viewer.trackedEntity = alpha.entity;
alpha.entity.viewFrom = new Cartesian3(-100, 0, 50);
// Add Cesium OSM Buildings, a global 3D buildings layer.
const osmBuildingsTileset = await createOsmBuildingsAsync();
viewer.scene.primitives.add(osmBuildingsTileset);

viewer.camera.flyTo({
  destination: Cartesian3.fromDegrees(105.8542, 21.0285, 1000), // Độ cao 1km
  orientation: {
      pitch: -0.5
  }
});

setInterval(() => {
  stateAlpha.lon += 0.00005;
  stateAlpha.lat += 0.00001;
  alpha.updatePosition(stateAlpha.lon, stateAlpha.lat, stateAlpha.alt);

  stateBeta.lon -= 0.00005;
  stateBeta.lat -= 0.00001;
  beta.updatePosition(stateBeta.lon, stateBeta.lat, stateBeta.alt);
}, 100);
// Fly the camera to San Francisco at the given longitude, latitude, and height.
// viewer.camera.flyTo({
//   destination: Cartesian3.fromDegrees(-122.4175, 37.655, 400),
//   orientation: {
//     heading: Math.toRadians(0.0),
//     pitch: Math.toRadians(-15.0),
//   },
// });

