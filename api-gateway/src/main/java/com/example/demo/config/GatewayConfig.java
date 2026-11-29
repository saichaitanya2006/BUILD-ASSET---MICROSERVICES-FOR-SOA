
package com.example.demo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Value("${buildasset.services.auth-url}")
    private String authServiceUrl;

    @Value("${buildasset.services.contractor-url}")
    private String contractorServiceUrl;

    @Value("${buildasset.services.equipment-url}")
    private String equipmentServiceUrl;

    @Value("${buildasset.services.rental-url}")
    private String rentalServiceUrl;

    @Value("${buildasset.services.dispatch-url}")
    private String dispatchServiceUrl;

    @Value("${buildasset.services.payment-url}")
    private String paymentServiceUrl;

    @Value("${buildasset.services.notification-url}")
    private String notificationServiceUrl;

    @Bean
    public RouteLocator gatewayRoutes(RouteLocatorBuilder builder) {

        return builder.routes()

                // Auth Service
                .route("auth-service", route -> route
                        .path("/api/auth/**")
                        .uri(authServiceUrl))

                // Contractor Service
                .route("contractor-service", route -> route
                        .path("/api/contractors/**")
                        .uri(contractorServiceUrl))

                // Equipment Service
                .route("equipment-service", route -> route
                        .path("/api/equipment/**")
                        .uri(equipmentServiceUrl))

                // Rental Service
                .route("rental-service", route -> route
                        .path("/api/rentals/**")
                        .uri(rentalServiceUrl))

                // Dispatch Service
                .route("dispatch-service", route -> route
                        .path("/api/dispatches/**")
                        .uri(dispatchServiceUrl))

                .route("payment-service", route -> route
                        .path("/api/payments/**")
                        .uri(paymentServiceUrl))

                .route("notification-service", route -> route
                        .path("/api/notifications/**")
                        .uri(notificationServiceUrl))

                .build();
    }
}
