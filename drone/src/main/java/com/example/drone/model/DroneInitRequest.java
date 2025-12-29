package com.example.drone.model;

import lombok.Data;

@Data
public class DroneInitRequest {
    private double lat;
    private double lon;
    private double altitude;
    private double heading;
    private double speed;
    private double altSpeed;
    private double safetyRadius;
}