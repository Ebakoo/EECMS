package com.example.eecms._security;

import com.example.eecms.user.Role;
import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements ApplicationRunner {

    public AdminInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username}")
    private String username;
    @Value("${app.admin.password}")
    private String password;
    @Value("${app.admin.first-name}")
    private String firstName;

    @Value("${app.admin.middle-name}")
    private String middleName;
    @Value("${app.admin.last-name}")
    private String lastName;


    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (userRepository.existsByRole(Role.SUPERADMIN)){
            IO.println("Super Admin exists!");
            return;
        }

        if (password == null || password.isBlank()){
            throw new IllegalStateException("Set Admin password before starting application");
        }

        if (userRepository.existsByUsernameIgnoreCase(username)){
            throw new IllegalStateException("The username is already in use");
        }

        User admin = new User();

        admin.setUsername(username);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setFirstName(firstName);
        admin.setMiddleName(middleName);
        admin.setLastName(lastName);
        admin.setRole(Role.SUPERADMIN);

        userRepository.save(admin);

        IO.println("Super Admin Initialized!");

    }
}
