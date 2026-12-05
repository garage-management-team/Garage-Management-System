CREATE TABLE password_reset_tokens (
                                       id BIGSERIAL PRIMARY KEY,

                                       customer_id UUID NOT NULL,

                                       token_hash VARCHAR(255) NOT NULL UNIQUE,

                                       expires_at TIMESTAMP NOT NULL,

                                       used BOOLEAN NOT NULL DEFAULT FALSE,

                                       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                       CONSTRAINT fk_password_reset_customer
                                           FOREIGN KEY (customer_id)
                                               REFERENCES customers(customer_id)
                                               ON DELETE CASCADE
);

CREATE INDEX idx_password_reset_customer
    ON password_reset_tokens(customer_id);