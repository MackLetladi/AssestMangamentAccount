package com.example.assestmangamentaccount.dto;

import lombok.Data;

import java.util.Set;

@Data
public class UpdateUserRequest {
    private String fullName;
    private String email;
    private String password;
    private Boolean active;
    private Long employeeId;
    private Set<Long> roleIds;
}
