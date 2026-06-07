package com.insurance.policy.repository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.insurance.policy.model.Claim;
import com.insurance.policy.model.Policy;

@Repository
public class PolicyRepository {

    private final Map<String, Policy> policies = new HashMap<>();
    private final Map<String, List<Claim>> claims = new HashMap<>();

    public PolicyRepository() {
        initializeData();
    }

    private void initializeData() {
        policies.put("POL1001", Policy.builder()
                .policyNumber("POL1001")
                .customerName("John Smith")
                .status("ACTIVE")
                .build());

        policies.put("POL1002", Policy.builder()
                .policyNumber("POL1002")
                .customerName("Jane Doe")
                .status("LAPSED")
                .build());

        policies.put("POL1003", Policy.builder()
                .policyNumber("POL1003")
                .customerName("Bob Wilson")
                .status("ACTIVE")
                .build());

        claims.put("POL1001", List.of(
                Claim.builder().policyNumber("POL1001").claimAmount(new BigDecimal("1000")).build(),
                Claim.builder().policyNumber("POL1001").claimAmount(new BigDecimal("1500")).build()));

        claims.put("POL1002", List.of(
                Claim.builder().policyNumber("POL1002").claimAmount(new BigDecimal("200")).build()));

        claims.put("POL1003", List.of(
                Claim.builder().policyNumber("POL1003").claimAmount(new BigDecimal("4000")).build(),
                Claim.builder().policyNumber("POL1003").claimAmount(new BigDecimal("2500")).build()));
    }

    public Optional<Policy> findByPolicyNumber(String policyNumber) {
        return Optional.ofNullable(policies.get(policyNumber));
    }

    public List<Claim> findClaimsByPolicyNumber(String policyNumber) {
        return claims.getOrDefault(policyNumber, Collections.emptyList());
    }

    public List<Policy> findAll() {
        return new ArrayList<>(policies.values());
    }
}
