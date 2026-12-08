ALTER TABLE manager_refresh_tokens
DROP CONSTRAINT fk_manager_refresh_tokens_manager;

ALTER TABLE manager_refresh_tokens
    ADD CONSTRAINT fk_manager_refresh_tokens_manager
        FOREIGN KEY (manager_id)
            REFERENCES garage_managers(manager_id)
            ON DELETE CASCADE;