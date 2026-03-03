package com.example.assestmangamentaccount;

import com.example.assestmangamentaccount.config.EnvLoader;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.web.config.EnableSpringDataWebSupport;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.web.client.RestTemplate;

import static org.springframework.data.web.config.EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO;

@SpringBootApplication
@EnableScheduling
@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)
@OpenAPIDefinition(
		info = @Info(
				title = "Asset Management Accounting API",
				version = "1.0.0",
				description = "Asset Management Accounting System API"
		)
)
public class AssestMangamentAccountApplication {

	public static void main(String[] args) {
		SpringApplication app = new SpringApplication(AssestMangamentAccountApplication.class);
		app.addInitializers(new EnvLoader());
		app.run(args);
	}

	@Bean
	public RestTemplate restTemplate() {
		return new RestTemplate();
	}

}
