package com.gms.repository;

import com.gms.model.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {

    boolean existsByGroupNameIgnoreCase(String groupName);

    boolean existsByGroupNameIgnoreCaseAndGroupIdNot(String groupName, Long groupId);

    Optional<Group> findByGroupNameIgnoreCase(String groupName);

    List<Group> findAllByOrderByCreatedAtDesc();

    List<Group> findByIsActiveTrueOrderByCreatedAtDesc();
}
