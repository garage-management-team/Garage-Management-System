package org.example.garageservicebackend.config;

import com.gms.grpc.customer.CustomerInformationServiceGrpc;

import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CustomerGrpcClientConfig {

    @Value("${grpc.customer.host}")
    private String customerGrpcHost;

    @Value("${grpc.customer.port}")
    private int customerGrpcPort;

    @Bean(destroyMethod = "shutdown")
    public ManagedChannel customerGrpcChannel() {
        return ManagedChannelBuilder
                .forAddress(customerGrpcHost, customerGrpcPort)
                .usePlaintext()
                .build();
    }

    @Bean
    public CustomerInformationServiceGrpc.CustomerInformationServiceBlockingStub
    customerInformationServiceBlockingStub(ManagedChannel customerGrpcChannel) {

        return CustomerInformationServiceGrpc
                .newBlockingStub(customerGrpcChannel);
    }
}