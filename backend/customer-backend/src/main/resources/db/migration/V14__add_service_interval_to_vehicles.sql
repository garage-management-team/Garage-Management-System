ALTER TABLE vehicles
    ADD COLUMN service_interval_days INTEGER;

ALTER TABLE vehicles
    ADD CONSTRAINT chk_vehicle_service_interval
        CHECK (
            service_interval_days IS NULL
                OR service_interval_days > 0
            );