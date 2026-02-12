package com.transportmanagement.dto;

import lombok.Data;

@Data
public class UpdateProfileRequestDto {
    private int userId;
    private String firstName;
    private String lastName;
    private String emailId;
    private String phoneNo;
}
