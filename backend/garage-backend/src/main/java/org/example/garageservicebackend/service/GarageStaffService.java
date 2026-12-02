package org.example.garageservicebackend.service;

import lombok.RequiredArgsConstructor;
import org.example.garageservicebackend.dto.request.CreateStaffRequest;
import org.example.garageservicebackend.entity.GaragePersonnel;
import org.example.garageservicebackend.entity.GarageStaff;
import org.example.garageservicebackend.repository.GaragePersonnelRepository;
import org.example.garageservicebackend.repository.GarageStaffRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.example.garageservicebackend.dto.response.StaffResponse;
import java.util.List;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GarageStaffService {

    private final GaragePersonnelRepository personnelRepository;
    private final GarageStaffRepository staffRepository;

    @Transactional
    public UUID createStaff(CreateStaffRequest request) {

        if (personnelRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "A person with this email already exists"
            );
        }

        OffsetDateTime now = OffsetDateTime.now();

        GaragePersonnel personnel = new GaragePersonnel();

        personnel.setPersonnelId(UUID.randomUUID());
        personnel.setFullName(request.getFullName());
        personnel.setEmail(request.getEmail());
        personnel.setPhoneNumber(request.getPhoneNumber());
        personnel.setPersonnelType(GaragePersonnel.PersonnelType.STAFF);
        personnel.setActive(true);
        personnel.setCreatedAt(now);
        personnel.setUpdatedAt(now);

        GaragePersonnel savedPersonnel =
                personnelRepository.save(personnel);

        GarageStaff staff = new GarageStaff();

        staff.setPersonnel(savedPersonnel);
        staff.setSpecialization(request.getSpecialization());

        GarageStaff savedStaff = staffRepository.save(staff);

        return savedStaff.getStaffId();
    }

    @Transactional(readOnly = true)
    public List<StaffResponse> getAllStaff() {

        return staffRepository.findAll()
                .stream()
                .map(staff -> new StaffResponse(
                        staff.getStaffId(),
                        staff.getPersonnel().getPersonnelId(),
                        staff.getPersonnel().getFullName(),
                        staff.getPersonnel().getEmail(),
                        staff.getPersonnel().getPhoneNumber(),
                        staff.getSpecialization(),
                        staff.getPersonnel().isActive()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public StaffResponse getStaffById(UUID staffId) {

        GarageStaff staff = staffRepository.findById(staffId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Staff member not found"));

        GaragePersonnel personnel = staff.getPersonnel();

        return new StaffResponse(
                staff.getStaffId(),
                personnel.getPersonnelId(),
                personnel.getFullName(),
                personnel.getEmail(),
                personnel.getPhoneNumber(),
                staff.getSpecialization(),
                personnel.isActive()
        );
    }
}