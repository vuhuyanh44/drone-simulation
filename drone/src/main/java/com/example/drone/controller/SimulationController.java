package com.example.drone.controller;

import com.example.drone.model.DroneInitRequest;
import com.example.drone.model.DroneModel;
import com.example.drone.service.SimulationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/simulation")
@CrossOrigin(origins = "*")
public class SimulationController {
    @Autowired
    private SimulationService simulationService;

    @PostMapping("/spawn")
    public DroneModel addDrone(@RequestBody DroneInitRequest request) {
        DroneModel drone = new DroneModel(request);
        return simulationService.addDrone(drone);
    }

    @GetMapping("/reset")
    public ResponseEntity<?> reset() {
        simulationService.removeAll();
        return ResponseEntity.ok().build();
    }
    @GetMapping("/sample")
    public ResponseEntity<?> addSampleData(){
        DroneModel drone1 = DroneModel.builder()
                .id(UUID.randomUUID().toString())
                .lat(21.028800)
                .lon(105.852300)
                .altitude(52.0)
                .heading(180.0)
                .speed(5.0)
                .altSpeed(-2.0)
                .safetyRadius(50.0)
                .build();
        DroneModel drone2 = DroneModel.builder()
                .id(UUID.randomUUID().toString())
                .lat(21.028200)
                .lon(105.852300)
                .altitude(47.0)
                .heading(0.0)
                .speed(5.0)
                .altSpeed(3.0)
                .safetyRadius(50.0)
                .build();
        DroneModel drone3 = DroneModel.builder()
                .id(UUID.randomUUID().toString())
                .lat(21.028500)
                .lon(105.852800)
                .altitude(50.0)
                .heading(270.0)
                .speed(8.0)
                .altSpeed(0.0)
                .safetyRadius(50.0)
                .build();
        simulationService.addDrone(drone1);
        simulationService.addDrone(drone2);
        simulationService.addDrone(drone3);
        return ResponseEntity.ok().build();
    }
}
