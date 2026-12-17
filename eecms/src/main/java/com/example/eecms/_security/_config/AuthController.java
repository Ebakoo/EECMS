package com.example.eecms._security._config;


import com.example.eecms.user.User;
import com.example.eecms.user.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.context.annotation.Bean;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("api/auth")
public class AuthController {
    public AuthController(AuthenticationManager authenticationManager, SecurityContextRepository contextRepository, UserRepository userRepository) {
        this.authenticationManager = authenticationManager;
        this.contextRepository = contextRepository;
        this.userRepository = userRepository;
    }
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository contextRepository;
    private final UserRepository userRepository;

    //Todo:  We can use Map<String, String> request for manual session, but now we need to create class LoginRequest for automatic and smoother flow
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
            ){

        String username = request.getUsername(); //we could have used request.get("username") if it was Map<>
        String password = request.getPassword();
        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(username, password)
                );

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
//
        SecurityContextHolder.setContext(context);

        contextRepository.saveContext( context, httpRequest, httpResponse);

//        HttpSession session = httpRequest.getSession(true);
//
//          session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);


        return ResponseEntity.ok(Map.of("message", "Login Successful",
                                        "username", authentication.getName(),
                                        "roles", authentication.getAuthorities()));
    }

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(Authentication authentication){


        String username = authentication.getName();

        User user = userRepository.findByUsernameIgnoreCase(username).orElseThrow(()->
                new UsernameNotFoundException("Username not found"));

        AuthUserResponse response = new AuthUserResponse(
                user.getId(),
                user.getUsername(),
                user.getFirstName(),
                user.getMiddleName(),
                user.getLastName(),
                user.getRole(),
                user.getDepartment()
        );
            return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest httpRequest,
                                    HttpServletResponse httpResponse,
                                    Authentication authentication){
        SecurityContextLogoutHandler logoutHandler = new SecurityContextLogoutHandler();

        logoutHandler.logout(httpRequest, httpResponse, authentication);

        return ResponseEntity.ok(Map.of("message", "Logout Successful"));

    }

}
