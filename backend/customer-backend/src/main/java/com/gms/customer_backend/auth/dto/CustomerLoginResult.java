package com.gms.customer_backend.auth.dto;

public class CustomerLoginResult {

    private final CustomerLoginResponse customer;
    private final String accessToken;
    private final String refreshToken;

    public CustomerLoginResult(CustomerLoginResponse customer, String accessToken, String refreshToken) {
        this.customer = customer;
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
    }
    public CustomerLoginResponse getCustomer() {
        return customer;
    }


    public String getAccessToken() {
        return accessToken;
    }

    public String getRefreshToken() {
        return refreshToken;
    }
}