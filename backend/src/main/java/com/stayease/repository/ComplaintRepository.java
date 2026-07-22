package com.stayease.repository;

import com.stayease.entity.Complaint;
import com.stayease.entity.ComplaintStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    @EntityGraph(attributePaths = {"customer", "customer.user"})
    List<Complaint> findByCustomerId(Long customerId);

    @EntityGraph(attributePaths = {"customer", "customer.user"})
    List<Complaint> findByStatus(ComplaintStatus status);

    @EntityGraph(attributePaths = {"customer", "customer.user"})
    List<Complaint> findByCategory(String category);
}
