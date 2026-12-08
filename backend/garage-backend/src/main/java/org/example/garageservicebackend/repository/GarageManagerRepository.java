package org.example.garageservicebackend.repository;

import org.example.garageservicebackend.entity.GarageManager;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface GarageManagerRepository
        extends JpaRepository<GarageManager, UUID> {

    @EntityGraph(attributePaths = {"personnel"})
    Optional<GarageManager> findByPersonnelPersonnelId(UUID personnelId);

    @EntityGraph(attributePaths = {"personnel"})
    Optional<GarageManager> findByPersonnelEmail(String email);

    @Query("""
            SELECT gm
            FROM GarageManager gm
            JOIN gm.personnel p
            WHERE LOWER(TRIM(p.email)) = LOWER(TRIM(:email))
            """)
    @EntityGraph(attributePaths = {"personnel"})
    Optional<GarageManager> findManagerByEmail(@Param("email") String email);
}
