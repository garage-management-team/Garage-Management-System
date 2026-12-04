CREATE TABLE refresh_tokens (
                                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

                                customer_id UUID NOT NULL,

                                token_hash VARCHAR(255) NOT NULL UNIQUE,

                                expires_at TIMESTAMP WITH TIME ZONE NOT NULL,

                                revoked BOOLEAN NOT NULL DEFAULT FALSE,

                                created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                CONSTRAINT fk_refresh_tokens_customer
                                    FOREIGN KEY (customer_id)
                                        REFERENCES customers(customer_id)
                                        ON DELETE CASCADE
);

CREATE INDEX idx_refresh_tokens_customer_id
    ON refresh_tokens(customer_id);