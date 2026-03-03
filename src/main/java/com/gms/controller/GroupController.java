package com.gms.controller;

import com.gms.dto.ApiResponse;
import com.gms.dto.GroupDTO;
import com.gms.dto.GroupRequestDTO;
import com.gms.service.GroupService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groups")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class GroupController {

    private final GroupService groupService;

    // GET /api/groups — Get all groups
    @GetMapping
    public ResponseEntity<ApiResponse<List<GroupDTO>>> getAllGroups() {
        List<GroupDTO> groups = groupService.getAllGroups();
        return ResponseEntity.ok(ApiResponse.success("Groups fetched successfully", groups));
    }

    // GET /api/groups/{id} — Get single group
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupDTO>> getGroupById(@PathVariable Long id) {
        GroupDTO group = groupService.getGroupById(id);
        return ResponseEntity.ok(ApiResponse.success("Group fetched successfully", group));
    }

    // POST /api/groups — Create a new group
    @PostMapping
    public ResponseEntity<ApiResponse<GroupDTO>> createGroup(@Valid @RequestBody GroupRequestDTO request) {
        GroupDTO created = groupService.createGroup(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Group created successfully", created));
    }

    // PUT /api/groups/{id} — Update group name
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupDTO>> updateGroup(
            @PathVariable Long id,
            @Valid @RequestBody GroupRequestDTO request) {
        GroupDTO updated = groupService.updateGroup(id, request);
        return ResponseEntity.ok(ApiResponse.success("Group updated successfully", updated));
    }

    // DELETE /api/groups/{id} — Soft delete group
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupDTO>> deleteGroup(@PathVariable Long id) {
        GroupDTO deleted = groupService.deleteGroup(id);
        return ResponseEntity.ok(ApiResponse.success("Group deactivated successfully", deleted));
    }

    // PATCH /api/groups/{id}/toggle — Toggle active/inactive status
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<GroupDTO>> toggleGroupStatus(@PathVariable Long id) {
        GroupDTO toggled = groupService.toggleGroupStatus(id);
        String msg = toggled.getIsActive() ? "Group activated successfully" : "Group deactivated successfully";
        return ResponseEntity.ok(ApiResponse.success(msg, toggled));
    }
}
