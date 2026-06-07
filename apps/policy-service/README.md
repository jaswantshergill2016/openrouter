# Policy Renewal Eligibility Service

A Spring Boot REST API that determines insurance policy renewal eligibility based on business rules.

## How to Run

### Prerequisites
- Java 17+
- Maven 3.8+ (or use the included Maven wrapper)

### Build & Run

```bash
cd apps/policy-service
./mvnw spring-boot:run
```

The application starts on `http://localhost:8080`.

### Run Tests

```bash
./mvnw test
```

## API Endpoints

### Get Policy by Number

```
GET /api/policies/{policyNumber}
```

**Example:**
```bash
curl http://localhost:8080/api/policies/POL1001
```

**Response (200 OK):**
```json
{
  "policyNumber": "POL1001",
  "customerName": "John Smith",
  "status": "ACTIVE",
  "totalClaimAmount": 2500,
  "renewalEligible": true
}
```

### Get All Policies

```
GET /api/policies
```

Returns all policies with renewal eligibility status.

### Error Responses

**Invalid policy number (400):**
```json
{ "message": "Invalid policy number" }
```

**Policy not found (404):**
```json
{ "message": "Policy not found" }
```

## Business Rules

A policy is eligible for renewal when:
1. Policy status is **ACTIVE**
2. Total claim amount in the last year is less than **$5,000**

## Assumptions

- All monetary values are in USD.
- Policy numbers must match the format `POL` followed by exactly 4 digits (e.g., `POL1001`).
- Data is stored in-memory; no database is required.
- Authentication is not implemented.
- All claims are considered as being within the last year for eligibility calculation.

## Design Decisions

- **Layered Architecture**: Controller → Service → Repository pattern for clear separation of concerns.
- **Repository Pattern**: Even with in-memory data, a repository abstraction is used to make future database integration straightforward (swap the in-memory implementation with a JPA repository).
- **Centralized Exception Handling**: `@RestControllerAdvice` provides a single place to manage error responses, keeping controllers clean.
- **Lombok**: Used to reduce boilerplate in models and DTOs while maintaining readability.
- **Builder Pattern**: Used for constructing domain objects and DTOs for clarity in tests and production code.

## Stretch Goal 2: Design Notes

### Database Migration (Oracle)

To replace in-memory data with Oracle database access:
1. Add `spring-boot-starter-data-jpa` and the Oracle JDBC driver dependency.
2. Convert `Policy` and `Claim` into JPA `@Entity` classes with appropriate `@Table`, `@Id`, and `@Column` annotations.
3. Replace `PolicyRepository` with a Spring Data JPA interface extending `JpaRepository`.
4. Configure connection properties in `application.properties` (URL, credentials, dialect).
5. Use database migration tools (Flyway/Liquibase) for schema versioning.

### Testing in Enterprise

- **Unit Tests**: Mock the repository layer with Mockito (as currently implemented).
- **Integration Tests**: Use `@SpringBootTest` with an embedded H2 database to test the full request lifecycle.
- **Contract Tests**: Use Spring Cloud Contract or Pact for consumer-driven contract testing between services.
- **Performance Tests**: Use Gatling or JMeter to load-test under expected enterprise traffic volumes.

### Performance Considerations

- Add pagination to the "get all policies" endpoint for large datasets.
- Cache frequently accessed policies using Spring Cache (`@Cacheable`).
- Use database indexing on `policy_number` and optimize claim queries with date filters.
- Consider connection pooling (HikariCP, included by default with Spring Boot).
