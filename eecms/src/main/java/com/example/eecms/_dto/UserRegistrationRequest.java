package com.example.eecms._dto;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UserRegistrationRequest {

    @NotBlank(message = "First name is required")
    private String firstName;
    @NotBlank(message = "Middle name is required")
    private String middleName;
    @NotBlank(message = "Last name is required")
    private String lastName;
    @NotBlank(message = "username is required")
    //Size could be added but lets decide later Todo: could be ID
    private String username;

    @NotBlank(message = "password is required")
    @Size(min = 8, message = "Password must contain at least 8 characters")
    private String password;
    private String department;

    public UserRegistrationRequest() {

    }

    public String getFirstName() {return firstName;}

    public void setFirstName(String firstName) {this.firstName = firstName;}

    public String getMiddleName() {return middleName;}

    public void setMiddleName(String middleName) {this.middleName = middleName;}

    public String getLastName() {return lastName;}

    public void setLastName(String lastName) {this.lastName = lastName;}

    public String getUsername() {return username;}

    public void setUsername(String username) {this.username = username;}

    public String getPassword() {return password;}

    public void setPassword(String password) {this.password = password;}

    public String getDepartment() {return department;}

    public void setDepartment(String department) {this.department = department;}
}
