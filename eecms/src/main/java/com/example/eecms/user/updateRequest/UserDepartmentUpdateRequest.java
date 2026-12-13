package com.example.eecms.user.updateRequest;

import jakarta.validation.constraints.NotBlank;

public class UserDepartmentUpdateRequest {

    @NotBlank
    private String department;

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }
}
