import {
    Cartesian3,
    SampledPositionProperty,
    VelocityOrientationProperty,
    JulianDate,
    VerticalOrigin,
    Color
  } from "cesium";
  
  export class DroneSim {
    constructor(viewer, name, assetUri, safetyRadius) {
      this.viewer = viewer;
      this.name = name;
      this.positionProperty = new SampledPositionProperty();
      
      this.entity = this.viewer.entities.add({
        name: this.name,
        position: this.positionProperty,
        orientation: new VelocityOrientationProperty(this.positionProperty),
        model: {
          uri: assetUri,
          minimumPixelSize: 128,
          maximumScale: 20000,
        },
        ellipsoid: {
            radii: new Cartesian3(safetyRadius, safetyRadius, safetyRadius),
            material: Color.CYAN.withAlpha(0.3),
            outline: false,
            // outlineColor: Cesium.Color.CYAN
          },
        label: {
          text: this.name,
          font: "30pt sans-serif",
          verticalOrigin: VerticalOrigin.BOTTOM,
          pixelOffset: new Cartesian3(0, -30, 0),
          fillColor: Color.YELLOW
        }
      });
    }
  
    updatePosition(lon, lat, alt, isColliding) {
      const now = JulianDate.now();
      const position = Cartesian3.fromDegrees(lon, lat, alt);
      this.positionProperty.addSample(now, position);
      if (isColliding) {
        this.entity.label.fillColor = Color.RED;
        this.entity.ellipsoid.material = Color.RED.withAlpha(0.3);
      } else {
        this.entity.label.fillColor = Color.YELLOW;
        this.entity.ellipsoid.material = Color.CYAN.withAlpha(0.3);
      }
    }
  }