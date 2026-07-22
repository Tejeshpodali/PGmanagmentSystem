package com.stayease.repository;

import com.stayease.entity.Payment;
import com.stayease.entity.PaymentStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @EntityGraph(attributePaths = {"customer", "customer.user", "allocation", "allocation.room"})
    List<Payment> findByCustomerId(Long customerId);

    @EntityGraph(attributePaths = {"customer", "customer.user", "allocation", "allocation.room"})
    List<Payment> findByStatus(PaymentStatus status);

    @EntityGraph(attributePaths = {"customer", "customer.user", "allocation", "allocation.room"})
    List<Payment> findByMonthAndYear(String month, Integer year);
}
