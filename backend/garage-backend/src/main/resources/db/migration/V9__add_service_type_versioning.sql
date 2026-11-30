-- Add service group ID
ALTER TABLE service_types
    ADD COLUMN service_group_id UUID;

-- Add version number
ALTER TABLE service_types
    ADD COLUMN version INTEGER NOT NULL DEFAULT 1;

-- Assign a unique group ID to each existing service
UPDATE service_types
SET service_group_id = service_type_id;

-- Make service group ID mandatory
ALTER TABLE service_types
    ALTER COLUMN service_group_id SET NOT NULL;

-- Remove unique constraint from service_name
ALTER TABLE service_types
DROP CONSTRAINT service_types_service_name_key;

-- Ensure version numbers are positive
ALTER TABLE service_types
    ADD CONSTRAINT chk_service_version
        CHECK (version > 0);

-- Ensure each service group has unique version numbers
ALTER TABLE service_types
    ADD CONSTRAINT unique_service_group_version
        UNIQUE (service_group_id, version);

-- Ensure only one active version per service group
CREATE UNIQUE INDEX unique_active_service_version
    ON service_types (service_group_id)
    WHERE is_active = TRUE;