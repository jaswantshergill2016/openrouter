package com.insurance.policy.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.insurance.policy.dto.PolicyResponse;
import com.insurance.policy.exception.InvalidPolicyNumberException;
import com.insurance.policy.exception.PolicyNotFoundException;
import com.insurance.policy.model.Claim;
import com.insurance.policy.model.Policy;
import com.insurance.policy.repository.PolicyRepository;

@Service
public class PolicyServiceImpl implements PolicyService {

    private static final Pattern POLICY_NUMBER_PATTERN = Pattern.compile("^POL\\d{4}$");
    private static final BigDecimal CLAIM_THRESHOLD = new BigDecimal("5000");
    private static final String ACTIVE_STATUS = "ACTIVE";

    private final PolicyRepository policyRepository;

    public PolicyServiceImpl(PolicyRepository policyRepository) {
        this.policyRepository = policyRepository;
    }

    @Override
    public PolicyResponse getPolicy(String policyNumber) {
        validatePolicyNumber(policyNumber);

        Policy policy = policyRepository.findByPolicyNumber(policyNumber)
                .orElseThrow(() -> new PolicyNotFoundException(policyNumber));

        return buildPolicyResponse(policy);
    }

    @Override
    public List<PolicyResponse> getAllPolicies() {
        return policyRepository.findAll().stream()
                .map(this::buildPolicyResponse)
                .toList();
    }

    private void validatePolicyNumber(String policyNumber) {
        if (policyNumber == null || !POLICY_NUMBER_PATTERN.matcher(policyNumber).matches()) {
            throw new InvalidPolicyNumberException(policyNumber);
        }
    }

    private PolicyResponse buildPolicyResponse(Policy policy) {
        List<Claim> claims = policyRepository.findClaimsByPolicyNumber(policy.getPolicyNumber());
        BigDecimal totalClaimAmount = claims.stream()
                .map(Claim::getClaimAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        boolean renewalEligible = isEligibleForRenewal(policy.getStatus(), totalClaimAmount);

        return PolicyResponse.builder()
                .policyNumber(policy.getPolicyNumber())
                .customerName(policy.getCustomerName())
                .status(policy.getStatus())
                .totalClaimAmount(totalClaimAmount)
                .renewalEligible(renewalEligible)
                .build();
    }

    private boolean isEligibleForRenewal(String status, BigDecimal totalClaimAmount) {
        return ACTIVE_STATUS.equals(status) && totalClaimAmount.compareTo(CLAIM_THRESHOLD) < 0;
    }
}
