import {
    Cartesian3,
    SampledPositionProperty,
    VelocityOrientationProperty,
    JulianDate,
    VerticalOrigin,
    Color
  } from "cesium";
  
  export class DroneSim {
    constructor(viewer, name, assetUri) {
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
        label: {
          text: this.name,
          font: "30pt sans-serif",
          verticalOrigin: VerticalOrigin.BOTTOM,
          pixelOffset: new Cartesian3(0, -30, 0),
          fillColor: Color.YELLOW
        }
      });
    }
  
    updatePosition(lon, lat, alt) {
      const now = JulianDate.now();
      const position = Cartesian3.fromDegrees(lon, lat, alt);
      this.positionProperty.addSample(now, position);
    }
  }