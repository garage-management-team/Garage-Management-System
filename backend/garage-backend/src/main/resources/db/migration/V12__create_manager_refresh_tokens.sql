CREATE TABLE manager_refresh_tokens (
                                        id UUID PRIMARY KEY,

                                        manager_id UUID NOT NULL,

                                        token_hash VARCHAR(255) NOT NULL UNIQUE,

                                        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,

                                        revoked BOOLEAN NOT NULL DEFAULT FALSE,

                                        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                        CONSTRAINT fk_manager_refresh_tokens_manager
                                            FOREIGN KEY (manager_id)
                                                REFERENCES garage_managers(personnel_id)
                                                ON DELETE CASCADE
);

CREATE INDEX idx_manager_refresh_tokens_manager_id
    ON manager_refresh_tokens(manager_id);

CREATE INDEX idx_manager_refresh_tokens_expires_at
    ON manager_refresh_tokens(expires_at);