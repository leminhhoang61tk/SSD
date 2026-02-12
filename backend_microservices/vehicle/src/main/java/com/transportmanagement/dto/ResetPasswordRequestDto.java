package com.transportmanagement.dto;

import lombok.Data;

@Data
public class ResetPasswordRequestDto {
    private String emailId;
    private String resetCode;
    private String newPassword;
}
