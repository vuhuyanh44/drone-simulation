package com.example.drone.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DroneModel {
    private String id;
    private double lat;
    private double lon;
    private double altitude; // m
    private double heading;  // 0-360
    private double speed; // m/s
    private double altSpeed;
    private double safetyRadius; // m
    private boolean isColliding = false;

    public DroneModel(DroneInitRequest req) {
        this.id = UUID.randomUUID().toString();
        this.lat = req.getLat();
        this.lon = req.getLon();
        this.altitude = req.getAltitude();
        this.heading = req.getHeading();
        this.speed = req.getSpeed();
        this.altSpeed = req.getAltSpeed();
        this.safetyRadius = req.getSafetyRadius();
        this.isColliding = false;
    }
}