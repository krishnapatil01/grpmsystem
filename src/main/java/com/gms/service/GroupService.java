package com.gms.service;

import com.gms.dto.GroupDTO;
import com.gms.dto.GroupRequestDTO;
import com.gms.exception.DuplicateGroupNameException;
import com.gms.exception.GroupLinkedToChainException;
import com.gms.exception.GroupNotFoundException;
import com.gms.model.Group;
import com.gms.repository.GroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class GroupService {

    private final GroupRepository groupRepository;

    // ─── Create Group ──────────────────────────────────────────────────────────

    public GroupDTO createGroup(GroupRequestDTO request) {
        String name = request.getGroupName().trim();

        if (groupRepository.existsByGroupNameIgnoreCase(name)) {
            throw new DuplicateGroupNameException(name);
        }

        Group group = Group.builder()
                .groupName(name)
                .isActive(true)
                .build();

        return toDTO(groupRepository.save(group));
    }

    // ─── Get All Groups ────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<GroupDTO> getAllGroups() {
        return groupRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ─── Get Group By ID ───────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public GroupDTO getGroupById(Long id) {
        Group group = groupRepository.findById(id)
                .orElseThrow(() -> new GroupNotFoundException(id));
        return toDTO(group);
    }

    // ─── Update Group ──────────────────────────────────────────────────────────

    public GroupDTO updateGroup(Long id, GroupRequestDTO request) {
        Group group = groupRepository.findById(id)
                .orElseThrow(() -> new GroupNotFoundException(id));

        String newName = request.getGroupName().trim();

        // Check duplicate name but exclude current group
        if (groupRepository.existsByGroupNameIgnoreCaseAndGroupIdNot(newName, id)) {
            throw new DuplicateGroupNameException(newName);
        }

        group.setGroupName(newName);
        return toDTO(groupRepository.save(group));
    }

    // ─── Soft Delete (Deactivate) Group ────────────────────────────────────────

    public GroupDTO deleteGroup(Long id) {
        Group group = groupRepository.findById(id)
                .orElseThrow(() -> new GroupNotFoundException(id));

        // Business rule: Group linked to a chain cannot be deleted
        // For now, we simulate: groups without a chain_id (null) can be deleted
        // In the future, this will check a chain relationship table
        if (isLinkedToChain(group)) {
            throw new GroupLinkedToChainException(group.getGroupName());
        }

        // Soft delete — set is_active to false
        group.setIsActive(false);
        return toDTO(groupRepository.save(group));
    }

    // ─── Toggle Active Status ──────────────────────────────────────────────────

    public GroupDTO toggleGroupStatus(Long id) {
        Group group = groupRepository.findById(id)
                .orElseThrow(() -> new GroupNotFoundException(id));

        group.setIsActive(!group.getIsActive());
        return toDTO(groupRepository.save(group));
    }

    // ─── Private Helpers ───────────────────────────────────────────────────────

    /**
     * Checks if a group is linked to any chain.
     * Currently stubbed — returns false so all new groups can be deleted.
     * Extend this when Chain entity is added.
     */
    private boolean isLinkedToChain(Group group) {
        // TODO: When Chain entity is added, query the chain table for this group's ID
        // e.g., return chainRepository.existsByGroup(group);
        return false;
    }

    private GroupDTO toDTO(Group group) {
        return GroupDTO.builder()
                .groupId(group.getGroupId())
                .groupName(group.getGroupName())
                .isActive(group.getIsActive())
                .createdAt(group.getCreatedAt())
                .updatedAt(group.getUpdatedAt())
                .build();
    }
}
