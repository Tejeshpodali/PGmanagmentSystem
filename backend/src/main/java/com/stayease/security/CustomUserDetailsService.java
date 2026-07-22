package com.stayease.security;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    // This will be fully implemented in Step 3 once UserRepository and User Entity are created.
    // For now, it is a robust placeholder to allow SecurityConfig to compile and bind cleanly.
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        throw new UsernameNotFoundException("User not found with email: " + username);
    }
}
