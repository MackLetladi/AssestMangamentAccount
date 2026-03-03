package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.dto.CreateUserRequest;
import com.example.assestmangamentaccount.dto.RoleRequest;
import com.example.assestmangamentaccount.dto.UpdateUserRequest;
import com.example.assestmangamentaccount.model.AppUser;
import com.example.assestmangamentaccount.model.Permission;
import com.example.assestmangamentaccount.model.Role;
import com.example.assestmangamentaccount.repository.AppUserRepository;
import com.example.assestmangamentaccount.repository.PermissionRepository;
import com.example.assestmangamentaccount.repository.RoleRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN') or hasAuthority('ADMIN_USERS')")
public class AdminController {

    private final AppUserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final PasswordEncoder passwordEncoder;

    // ==================== USERS ====================

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers() {
        return userRepository.findAll().stream().map(this::toUserMap).collect(Collectors.toList());
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(u -> ResponseEntity.ok(toUserMap(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@Valid @RequestBody CreateUserRequest req) {
        if (userRepository.existsByUsername(req.getUsername())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username already exists"));
        }

        Set<Role> roles = new HashSet<>();
        if (req.getRoleIds() != null) {
            roles = new HashSet<>(roleRepository.findAllById(req.getRoleIds()));
        }

        AppUser user = AppUser.builder()
                .username(req.getUsername())
                .password(passwordEncoder.encode(req.getPassword()))
                .fullName(req.getFullName())
                .email(req.getEmail())
                .active(true)
                .roles(roles)
                .build();

        userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(toUserMap(user));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UpdateUserRequest req) {
        AppUser user = userRepository.findById(id).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        if (req.getFullName() != null) user.setFullName(req.getFullName());
        if (req.getEmail() != null) user.setEmail(req.getEmail());
        if (req.getActive() != null) user.setActive(req.getActive());
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        }
        if (req.getRoleIds() != null) {
            user.setRoles(new HashSet<>(roleRepository.findAllById(req.getRoleIds())));
        }

        userRepository.save(user);
        return ResponseEntity.ok(toUserMap(user));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) return ResponseEntity.notFound().build();
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== ROLES ====================

    @GetMapping("/roles")
    public List<Map<String, Object>> listRoles() {
        return roleRepository.findAll().stream().map(this::toRoleMap).collect(Collectors.toList());
    }

    @GetMapping("/roles/{id}")
    public ResponseEntity<?> getRole(@PathVariable Long id) {
        return roleRepository.findById(id)
                .map(r -> ResponseEntity.ok(toRoleMap(r)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/roles")
    public ResponseEntity<?> createRole(@Valid @RequestBody RoleRequest req) {
        if (roleRepository.existsByName(req.getName())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Role name already exists"));
        }

        Set<Permission> permissions = new HashSet<>();
        if (req.getPermissionIds() != null) {
            permissions = new HashSet<>(permissionRepository.findAllById(req.getPermissionIds()));
        }

        Role role = Role.builder()
                .name(req.getName())
                .description(req.getDescription())
                .permissions(permissions)
                .build();

        roleRepository.save(role);
        return ResponseEntity.status(HttpStatus.CREATED).body(toRoleMap(role));
    }

    @PutMapping("/roles/{id}")
    public ResponseEntity<?> updateRole(@PathVariable Long id, @RequestBody RoleRequest req) {
        Role role = roleRepository.findById(id).orElse(null);
        if (role == null) return ResponseEntity.notFound().build();

        if (req.getName() != null) role.setName(req.getName());
        if (req.getDescription() != null) role.setDescription(req.getDescription());
        if (req.getPermissionIds() != null) {
            role.setPermissions(new HashSet<>(permissionRepository.findAllById(req.getPermissionIds())));
        }

        roleRepository.save(role);
        return ResponseEntity.ok(toRoleMap(role));
    }

    @DeleteMapping("/roles/{id}")
    public ResponseEntity<?> deleteRole(@PathVariable Long id) {
        if (!roleRepository.existsById(id)) return ResponseEntity.notFound().build();
        roleRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== PERMISSIONS ====================

    @GetMapping("/permissions")
    public List<Permission> listPermissions() {
        return permissionRepository.findAll();
    }

    // ==================== HELPERS ====================

    private Map<String, Object> toUserMap(AppUser u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.getId());
        m.put("username", u.getUsername());
        m.put("fullName", u.getFullName());
        m.put("email", u.getEmail());
        m.put("active", u.getActive());
        m.put("createdAt", u.getCreatedAt());
        m.put("roles", u.getRoles().stream().map(r -> {
            Map<String, Object> rm = new LinkedHashMap<>();
            rm.put("id", r.getId());
            rm.put("name", r.getName());
            return rm;
        }).collect(Collectors.toList()));
        return m;
    }

    private Map<String, Object> toRoleMap(Role r) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", r.getId());
        m.put("name", r.getName());
        m.put("description", r.getDescription());
        m.put("permissions", r.getPermissions().stream().map(p -> {
            Map<String, Object> pm = new LinkedHashMap<>();
            pm.put("id", p.getId());
            pm.put("code", p.getCode());
            pm.put("description", p.getDescription());
            pm.put("module", p.getModule());
            return pm;
        }).collect(Collectors.toList()));
        m.put("createdAt", r.getCreatedAt());
        return m;
    }
}
