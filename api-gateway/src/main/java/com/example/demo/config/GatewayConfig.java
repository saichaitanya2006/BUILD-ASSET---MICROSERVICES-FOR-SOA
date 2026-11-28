
package com.example.demo.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator gatewayRoutes(RouteLocatorBuilder builder) {

        return builder.routes()

                // Auth Service
                .route("auth-service", route -> route
                        .path("/api/auth/**")
                        .uri("lb://auth-service"))

                // Contractor Service
                .route("contractor-service", route -> route
                        .path("/api/contractors/**")
                        .uri("lb://contractor-service"))

                // Equipment Service
                .route("equipment-service", route -> route
                        .path("/api/equipment/**")
                        .uri("lb://equipment-service"))

                // Rental Service
                .route("rental-service", route -> route
                        .path("/api/rentals/**")
                        .uri("lb://rental-service"))

                // Dispatch Service
                .route("dispatch-service", route -> route
                        .path("/api/dispatches/**")
                        .uri("lb://dispatch-service"))

                .build();
    }
}
