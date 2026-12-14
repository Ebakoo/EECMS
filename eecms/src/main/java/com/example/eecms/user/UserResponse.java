package com.example.eecms.user;

public class UserResponse {
    private Long id;
    private String firstName;
    private String middleName;
    private String lastName;
    private String username;
    private Role role;
    private String department;
    private boolean isActive;

    public UserResponse(User user) {
        this.id = user.getId();
        this.firstName = user.getFirstName();
        this.middleName = user.getMiddleName();
        this.lastName = user.getLastName();
        this.username = user.getUsername();
        this.role = user.getRole();
        this.department = user.getDepartment();
        this.isActive = user.isActive();
    }

    public Long getId() {
        return id;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getMiddleName() {
        return middleName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getUsername() {
        return username;
    }

    public Role getRole() {
        return role;
    }

    public String getDepartment() {
        return department;
    }

    public boolean isActive() {
        return isActive;
    }
}
