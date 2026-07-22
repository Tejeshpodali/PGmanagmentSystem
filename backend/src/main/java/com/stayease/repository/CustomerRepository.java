package com.stayease.repository;

import com.stayease.entity.Customer;
import com.stayease.entity.CustomerStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    @EntityGraph(attributePaths = {"user"})
    Optional<Customer> findByUserId(Long userId);

    @EntityGraph(attributePaths = {"user"})
    Optional<Customer> findByUserEmail(String email);

    @EntityGraph(attributePaths = {"user"})
    List<Customer> findByStatus(CustomerStatus status);

    @EntityGraph(attributePaths = {"user"})
    @Query("SELECT c FROM Customer c WHERE " +
           "LOWER(c.user.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.user.email) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "c.user.phone LIKE CONCAT('%', :query, '%')")
    List<Customer> searchCustomers(@Param("query") String query);
}
