package com.gms.customer_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.kafka.annotation.EnableKafka;

@SpringBootApplication
@EnableKafka
public class CustomerBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(CustomerBackendApplication.class, args);
	}

}
