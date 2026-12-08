CREATE TABLE manager_password_reset_tokens (
                                               id UUID PRIMARY KEY,
                                               token VARCHAR(255) NOT NULL UNIQUE,
                                               manager_id UUID NOT NULL,
                                               expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
                                               used BOOLEAN NOT NULL DEFAULT FALSE,
                                               created_at TIMESTAMP WITH TIME ZONE NOT NULL,

                                               CONSTRAINT fk_manager_password_reset_tokens_manager
                                                   FOREIGN KEY (manager_id)
                                                       REFERENCES garage_managers(manager_id)
);