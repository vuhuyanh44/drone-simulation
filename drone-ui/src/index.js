import {
  Viewer,
  Cartesian3,
  createOsmBuildingsAsync,
  defined,
  createWorldTerrainAsync,
  Ion,
  IonResource,
  ScreenSpaceEventType,
  Cartographic,
  ScreenSpaceEventHandler,
  Math,
  Cartesian2,
  Color,
  VerticalOrigin,
} from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./css/main.css";
import { DroneSim } from "./js/DroneSim";
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlOTU3NzBiNi0yZjk0LTRkM2QtYjhmMS0xZDEzNWVmYmU1MDUiLCJpZCI6MzcyODE3LCJpYXQiOjE3NjY3MTk4OTh9.O3ku5Dx0UPzn0kJX_g4NCIQWZ_VgqLM94kK-nD6npgs";

const viewer = new Viewer("cesiumContainer", {
  terrainProvider: await createWorldTerrainAsync(),
  shouldAnimate: true,
  // terrain: Terrain.fromWorldTerrain(),
});

const osmBuildingsTileset = await createOsmBuildingsAsync();
viewer.scene.primitives.add(osmBuildingsTileset);

const panel = document.getElementById('control-panel');
const openBtn = document.getElementById('toggle-panel-btn');
const closeBtn = document.getElementById('close-panel-btn');
const btnAddDrones = document.getElementById('btnAddDrones');
const btnRemoveDrones = document.getElementById('btnClearDrones');
const btnAddSampleDrones = document.getElementById('btnAddSampleDrones');
const btnMoveCamera = document.getElementById('btnMoveCamera');

closeBtn.onclick = () => {
  panel.style.display = 'none';
  openBtn.style.display = 'block';
};

openBtn.onclick = () => {
  panel.style.display = 'block';
  openBtn.style.display = 'none';
};

const droneMap = new Map();
let isFirstZoom = true;

btnAddDrones.onclick = async () => {
  const payload = {
    lat: parseFloat(document.getElementById('req_lat').value),
    lon: parseFloat(document.getElementById('req_lon').value),
    altitude: parseFloat(document.getElementById('req_alt').value),
    heading: parseFloat(document.getElementById('req_heading').value),
    speed: parseFloat(document.getElementById('req_speed').value),
    altSpeed: parseFloat(document.getElementById('req_altSpeed').value),
    safetyRadius: parseFloat(document.getElementById('req_radius').value)
  };

  try {
    const response = await fetch(`http://localhost:8082/api/simulation/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const data = await response.json();
      console.log("Drone Deployed:", data);
    }
  } catch (error) {
    console.error("Add failed:", error);
  }
};

btnMoveCamera.onclick = async () => {
  viewer.camera.flyTo({
    destination: Cartesian3.fromDegrees(
      parseFloat(document.getElementById('req_lon').value),
      parseFloat(document.getElementById('req_lat').value),
      parseFloat(document.getElementById('req_alt').value)
    ),
    orientation: {
      pitch: -0.5
    }
  });
};

btnRemoveDrones.onclick = async () => {
  try {
    const response = await fetch(`http://localhost:8082/api/simulation`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.ok) {

      console.log("All Drones Removed");
    }
  } catch (error) {
    console.error("Remove failed:", error);
  }
};

btnAddSampleDrones.onclick = async () => {
  try {
    const response = await fetch(`http://localhost:8082/api/simulation/sample`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.ok) {
      console.log("Added Sample Drones");
    }
  } catch (error) {
    console.error("Add failed:", error);
  }
};

const droneResources = [
  await IonResource.fromAssetId(4287695),
  await IonResource.fromAssetId(4287747),
];

function syncDroneMapWithSet(droneMap, droneIdSet, viewer) {
  for (const [id, drone] of droneMap.entries()) {

    if (!droneIdSet.includes(id)) {
      if (drone.entity) {
        viewer.entities.remove(drone.entity);
      }
      droneMap.delete(id);
    }
  }
}

function registerDrone(id, safetyRadius) {
  const assetResource = droneResources[droneMap.size % droneResources.length];
  const drone = new DroneSim(viewer, "Drone " + (droneMap.size + 1), assetResource, safetyRadius);
  droneMap.set(id, drone);
  return drone;
}

const alertCooldowns = new Map();
const COOLDOWN_TIME = 10000;

function showCollisionToast(title, message) {
    let container = document.getElementById('toast-container');
    
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 5px;">⚠️ ${title}!</div>
        <div style="font-size: 13px;">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, COOLDOWN_TIME);
}

function handleCollisionAlert(data) {
    const pairKey = [data.droneId1, data.droneId1].sort().join('-');
    
    const now = Date.now();
    const lastAlertTime = alertCooldowns.get(pairKey) || 0;

    if (now - lastAlertTime > COOLDOWN_TIME) {
        showCollisionToast(data.title, data.message);
        
        alertCooldowns.set(pairKey, now);
        
        setTimeout(() => alertCooldowns.delete(pairKey), COOLDOWN_TIME);
    }
}

const handler = new ScreenSpaceEventHandler(viewer.scene.canvas);
handler.setInputAction(function (movement) {
    const ray = viewer.camera.getPickRay(movement.position);
    const cartesian = viewer.scene.globe.pick(ray, viewer.scene);

    if (defined(cartesian)) {
        const cartographic = Cartographic.fromCartesian(cartesian);
        
        const longitude = Math.toDegrees(cartographic.longitude);
        const latitude = Math.toDegrees(cartographic.latitude);
        const altitude = cartographic.height; 

        console.log(`Tọa độ đã chọn: Lon: ${longitude}, Lat: ${latitude}, Alt: ${altitude}`);

        document.getElementById('req_lon').value = longitude.toFixed(15);
        document.getElementById('req_lat').value = latitude.toFixed(15);
        
        addTemporaryMarker(cartesian);
    }
}, ScreenSpaceEventType.LEFT_CLICK);

let tempMarker = null;

function addTemporaryMarker(position) {
    if (tempMarker) {
        viewer.entities.remove(tempMarker);
    }
    tempMarker = viewer.entities.add({
        position: position,
        point: {
            pixelSize: 10,
            color: Color.YELLOW,
            outlineColor: Color.BLACK,
            outlineWidth: 2
        }
    });
}

async function init() {

  const stompClient = new Client({
    brokerURL: 'ws://localhost:8082/ws-drone-simulation',
    webSocketFactory: () => new SockJS('http://localhost:8082/ws-drone-simulation'),
    onConnect: () => {
      console.log('WebSocket connected');

      stompClient.subscribe('/topic/telemetry', (message) => {
        const droneList = JSON.parse(message.body);

        syncDroneMapWithSet(droneMap, droneList.map(item => item.id), viewer);
        if (droneMap.size === 0) {
          isFirstZoom = true;
        }

        droneList.forEach(item => {
          const drone = droneMap.get(item.id);
          if (!drone) {
            registerDrone(item.id, item.safetyRadius);
            drone = droneMap.get(item.id);
          }
    
          drone.updatePosition(item.lon, item.lat, item.altitude, item.colliding);

          if (isFirstZoom) {
            viewer.trackedEntity = drone.entity;
            isFirstZoom = false;
          }
        });

      });
      stompClient.subscribe('/topic/warning', (message) => {
        const alertList = JSON.parse(message.body);
        alertList.forEach(alertData => {
          handleCollisionAlert(alertData);
        });
      });
    }
  });

  stompClient.activate();
}

init();