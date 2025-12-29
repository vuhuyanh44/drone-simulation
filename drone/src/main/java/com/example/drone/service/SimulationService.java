package com.example.drone.service;

import com.example.drone.model.Drone;
import com.example.drone.model.WarningMessage;
import com.example.drone.utils.GeoUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Slf4j
public class SimulationService {
    private final Map<String, Drone> activeDrones = new ConcurrentHashMap<>();

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public Drone addDrone(Drone drone) {
        activeDrones.put(drone.getId(), drone);
        return drone;
    }

    public void removeAll() {
        activeDrones.clear();
    }

    //100ms (10Hz)
    @Scheduled(fixedRate = 100)
    public void simulationLoop() {
        if (activeDrones.isEmpty()) return;

        double deltaTime = 0.1;

        List<Drone> droneList = new ArrayList<>(activeDrones.values());
        List<WarningMessage> warningMessageList = new ArrayList<>();

        droneList.forEach(d -> d.setColliding(false));

        for (Drone drone : droneList) {
            GeoUtils.moveDrone(drone, deltaTime);
            log.info(String.format("Position of drone %s: %f, %f, %f", drone.getId(), drone.getLat(), drone.getLon(), drone.getAltitude()));
        }

        for (int i = 0; i < droneList.size(); i++) {
            for (int j = i + 1; j < droneList.size(); j++) {
                Drone d1 = droneList.get(i);
                Drone d2 = droneList.get(j);

                double distance = GeoUtils.calculateDistance(d1, d2);
                double collisionThreshold = d1.getSafetyRadius() + d2.getSafetyRadius();

                if (distance < collisionThreshold) {
                    d1.setColliding(true);
                    d2.setColliding(true);
                    log.warn("WARNING: Collision detected between {} and {}", d1.getId(), d2.getId());
                    WarningMessage warning = new WarningMessage(
                            d1.getId(),
                            d2.getId(),
                            "COLLISION WARNING",
                            String.format("WARNING: Collision detected between %s and %s \nat lat:%f lon:%f alt%f",
                                    d1.getId(), d2.getId(), d1.getLat(), d1.getLon(), d1.getAltitude())
                    );
                    warningMessageList.add(warning);
                }
            }
        }
        messagingTemplate.convertAndSend("/topic/telemetry", droneList);
        messagingTemplate.convertAndSend("/topic/warning", warningMessageList);
    }
}
