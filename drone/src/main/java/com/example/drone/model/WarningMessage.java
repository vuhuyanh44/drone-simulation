package com.example.drone.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class WarningMessage {
    private String droneId1;
    private String droneId2;
    private String title;
    private String message;
}
