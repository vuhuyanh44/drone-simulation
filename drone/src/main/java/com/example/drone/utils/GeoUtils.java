package com.example.drone.utils;

import com.example.drone.model.DroneModel;

public class GeoUtils {
    private static final double EARTH_RADIUS = 6371000;

    public static void moveDrone(DroneModel drone, double deltaTimeInSeconds) {
        double distance = drone.getSpeed() * deltaTimeInSeconds;
        double distRatio = distance / EARTH_RADIUS;
        double distRatioSine = Math.sin(distRatio);
        double distRatioCosine = Math.cos(distRatio);

        double startLatRad = Math.toRadians(drone.getLat());
        double startLonRad = Math.toRadians(drone.getLon());
        double startLatCos = Math.cos(startLatRad);
        double startLatSin = Math.sin(startLatRad);

        double headingRad = Math.toRadians(drone.getHeading());

        double endLatRad = Math.asin((startLatSin * distRatioCosine) + (startLatCos * distRatioSine * Math.cos(headingRad)));
        double endLonRad = startLonRad + Math.atan2(
                Math.sin(headingRad) * distRatioSine * startLatCos,
                distRatioCosine - startLatSin * Math.sin(endLatRad)
        );

        double endAlt = drone.getAltitude() + drone.getAltSpeed() * deltaTimeInSeconds;

        drone.setAltitude(endAlt);
        drone.setLat(Math.toDegrees(endLatRad));
        drone.setLon(Math.toDegrees(endLonRad));
    }

    public static double calculateDistance(DroneModel d1, DroneModel d2) {
        double dLat = Math.toRadians(d2.getLat() - d1.getLat());
        double dLon = Math.toRadians(d2.getLon() - d1.getLon());
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(d1.getLat())) * Math.cos(Math.toRadians(d2.getLat())) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distance2D = EARTH_RADIUS * c;

        double altDiff = Math.abs(d1.getAltitude() - d2.getAltitude());

        return Math.sqrt(Math.pow(distance2D, 2) + Math.pow(altDiff, 2));
    }
}