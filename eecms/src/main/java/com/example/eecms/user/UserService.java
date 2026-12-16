package com.example.eecms.user;


import com.example.eecms._dto.ChangePasswordRequest;
import com.example.eecms._dto.UserRegistrationRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User registerUser(UserRegistrationRequest request){
        if (userRepository.existsByUsernameIgnoreCase(request.getUsername())) {
            throw new IllegalArgumentException("username already exist");
        }

        User user = new User();

        user.setFirstName(request.getFirstName());
        user.setMiddleName(request.getMiddleName());
        user.setLastName(request.getLastName());
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDepartment(request.getDepartment().trim());

        user.setRole(Role.EMPLOYEE);
        return userRepository.save(user);
    }

    public User changeUserRole(Long userId, Role newRole, String adminUsername){


        User admin = userRepository.findByUsernameIgnoreCase(adminUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (admin.getRole() != Role.SUPERADMIN) {
            throw new IllegalArgumentException(
                    "Only Superadmin can change user roles"
            );
        }
        //Todo: I may have to keep this one away, because admin should also need a privilege to demote the role.
//        if (newRole != Role.MANAGER &&
//                newRole != Role.FINANCE_OFFICER) {
//            throw new IllegalArgumentException(
//                    "You can only assign MANAGER or FINANCE_OFFICER"
//            );
//        }

        if (newRole == null || newRole == Role.SUPERADMIN){
            throw new IllegalArgumentException("Invalid Role assignment");
        }

        //Todo: manager must have a department
            User employee = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Employee not found"));

            if (newRole == Role.MANAGER &&
                (employee.getDepartment() == null ||
                        employee.getDepartment().isBlank())) {
                 throw new IllegalArgumentException(
                         "Employee must have a department before becoming a manager");
            }

            employee.setRole(newRole);
            return userRepository.save(employee);

    }

    public List<User> viewAllUsers(String adminUsername){

        User admin = userRepository.findByUsernameIgnoreCase(adminUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (admin.getRole() != Role.SUPERADMIN) {
            throw new IllegalArgumentException(
                    "Only Superadmin can view all users"
            );
        }

        return userRepository.findAll();
    }

    public User changeUserDepartment(Long userId, String newDepartment, String adminUsername){

        User admin = userRepository.findByUsernameIgnoreCase(adminUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (admin.getRole() != Role.SUPERADMIN) {
            throw new IllegalArgumentException(
                    "Only Superadmin can change user departments"
            );
        }

        User employee = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (newDepartment == null || newDepartment.isBlank()) {
            throw new IllegalArgumentException("Department cannot be empty");
        }


        employee.setDepartment(newDepartment.trim());

        return userRepository.save(employee);
    }


    public User changeUserStatus(Long userId, boolean active, String adminUsername) {

        User admin = userRepository.findByUsernameIgnoreCase(adminUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (admin.getRole() != Role.SUPERADMIN) {
            throw new IllegalArgumentException(
                    "Only Superadmin can change account status"
            );
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (admin.getId().equals(user.getId())) {
            throw new IllegalArgumentException(
                    "Superadmin cannot deactivate their own account"
            );
        }

        user.setActive(active);

        return userRepository.save(user);
    }

    public void changePassword(String username, ChangePasswordRequest request){

        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        if (request.getNewPassword() == null ||
                request.getNewPassword().length() < 8) {

            throw new IllegalArgumentException(
                    "New password must be at least 8 characters long");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));

        userRepository.save(user);

    }
}
