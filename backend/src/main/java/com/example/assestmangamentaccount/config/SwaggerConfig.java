package com.example.assestmangamentaccount.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .servers(List.of(
                        new Server().url("http://localhost:8080/api").description("Development Server"),
                        new Server().url("https://api.assetmanagement.com/api").description("Production Server")
                ))
                .info(new Info()
                        .title("Asset Management Accounting API")
                        .version("1.0.0")
                        .description("Comprehensive REST API for Asset Management Accounting - managing products, stock, purchasing, sales, production, and financial transactions")
                        .contact(new Contact()
                                .name("Asset Management Team")
                                .email("support@assetmanagement.com"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://www.apache.org/licenses/LICENSE-2.0.html")));
    }
}
