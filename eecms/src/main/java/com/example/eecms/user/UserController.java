package com.example.eecms.user;

import com.example.eecms._dto.ChangePasswordRequest;
import com.example.eecms._dto.UserRegistrationRequest;
import com.example.eecms.user.updateRequest.UserDepartmentUpdateRequest;
import com.example.eecms.user.updateRequest.UserRoleUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    public UserController(UserService userService) {
        this.userService = userService;
    }
    private final UserService userService;

    @PostMapping("/register")
    public ResponseEntity<String> registerUser(@Valid @RequestBody UserRegistrationRequest request){
        try {
            userService.registerUser(request);
            return ResponseEntity.status(HttpStatus.CREATED).body("User Registered Successfully");

        }
        catch (IllegalArgumentException e){
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(e.getMessage());
        }

    }


    @PatchMapping("/{userId}/role")
    public ResponseEntity<String> changeUserRole(
            @PathVariable Long userId,
            @Valid @RequestBody UserRoleUpdateRequest request,
            Authentication authentication
    ) {

        try {
            userService.changeUserRole(
                    userId,
                    request.getRole(),
                    authentication.getName()
            );

            return ResponseEntity.ok("User role updated successfully");

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/admin/users")
    public ResponseEntity<List<UserResponse>> viewAllUsers(
            Authentication authentication
    ) {

        String username = authentication.getName();

        List<User> users = userService.viewAllUsers(username);

        List<UserResponse> response = users.stream()
                .map(UserResponse::new)
                .toList();

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}/department")
    public ResponseEntity<String> changeUserDepartment(
            @PathVariable Long userId,
            @Valid @RequestBody UserDepartmentUpdateRequest updateRequest,
            Authentication authentication
    ) {

        try {
            userService.changeUserDepartment(
                    userId,
                    updateRequest.getDepartment(),
                    authentication.getName()
            );

            return ResponseEntity.ok("User department updated successfully");

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{userId}/status")
    public ResponseEntity<String> changeUserStatus(
            @PathVariable Long userId, @RequestBody boolean active,
            Authentication authentication) {

        try {
            userService.changeUserStatus(userId, active, authentication.getName());

            return ResponseEntity.ok(
                    active ? "Account activated successfully"
                            : "Account deactivated successfully"
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }


    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        try {
            userService.changePassword(
                    authentication.getName(),
                    request
            );

            return ResponseEntity.ok("Password changed successfully");

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
