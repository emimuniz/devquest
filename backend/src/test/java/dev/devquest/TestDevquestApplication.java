package dev.devquest;

import org.springframework.boot.SpringApplication;

public class TestDevquestApplication {

	public static void main(String[] args) {
		SpringApplication.from(DevquestApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
