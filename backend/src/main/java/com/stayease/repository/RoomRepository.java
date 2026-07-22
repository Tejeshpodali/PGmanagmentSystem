package com.stayease.repository;

import com.stayease.entity.Room;
import com.stayease.entity.RoomStatus;
import com.stayease.entity.SharingType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomNumber(String roomNumber);
    List<Room> findByStatus(RoomStatus status);
    List<Room> findBySharingType(SharingType sharingType);
    List<Room> findByFloor(Integer floor);
}
