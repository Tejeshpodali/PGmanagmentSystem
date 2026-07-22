package com.stayease.repository;

import com.stayease.entity.Allocation;
import com.stayease.entity.AllocationStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AllocationRepository extends JpaRepository<Allocation, Long> {

    @EntityGraph(attributePaths = {"customer", "customer.user", "room"})
    Optional<Allocation> findByCustomerIdAndStatus(Long customerId, AllocationStatus status);

    @EntityGraph(attributePaths = {"customer", "customer.user", "room"})
    List<Allocation> findByRoomIdAndStatus(Long roomId, AllocationStatus status);

    @EntityGraph(attributePaths = {"customer", "customer.user", "room"})
    List<Allocation> findByStatus(AllocationStatus status);
}
