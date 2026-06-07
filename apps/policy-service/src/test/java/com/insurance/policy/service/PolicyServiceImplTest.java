package com.insurance.policy.service;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.insurance.policy.dto.PolicyResponse;
import com.insurance.policy.exception.InvalidPolicyNumberException;
import com.insurance.policy.exception.PolicyNotFoundException;
import com.insurance.policy.model.Claim;
import com.insurance.policy.model.Policy;
import com.insurance.policy.repository.PolicyRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PolicyServiceImplTest {

    @Mock
    private PolicyRepository policyRepository;

    @InjectMocks
    private PolicyServiceImpl policyService;

    private Policy activePolicy;
    private Policy lapsedPolicy;
    private Policy activePolicyHighClaims;

    @BeforeEach
    void setUp() {
        activePolicy = Policy.builder()
                .policyNumber("POL1001")
                .customerName("John Smith")
                .status("ACTIVE")
                .build();

        lapsedPolicy = Policy.builder()
                .policyNumber("POL1002")
                .customerName("Jane Doe")
                .status("LAPSED")
                .build();

        activePolicyHighClaims = Policy.builder()
                .policyNumber("POL1003")
                .customerName("Bob Wilson")
                .status("ACTIVE")
                .build();
    }

    @Test
    @DisplayName("Should return eligible policy when status is ACTIVE and claims below threshold")
    void getPolicy_eligibleForRenewal() {
        when(policyRepository.findByPolicyNumber("POL1001")).thenReturn(Optional.of(activePolicy));
        when(policyRepository.findClaimsByPolicyNumber("POL1001")).thenReturn(List.of(
                Claim.builder().policyNumber("POL1001").claimAmount(new BigDecimal("1000")).build(),
                Claim.builder().policyNumber("POL1001").claimAmount(new BigDecimal("1500")).build()));

        PolicyResponse response = policyService.getPolicy("POL1001");

        assertThat(response.getPolicyNumber()).isEqualTo("POL1001");
        assertThat(response.getCustomerName()).isEqualTo("John Smith");
        assertThat(response.getStatus()).isEqualTo("ACTIVE");
        assertThat(response.getTotalClaimAmount()).isEqualByComparingTo(new BigDecimal("2500"));
        assertThat(response.isRenewalEligible()).isTrue();
    }

    @Test
    @DisplayName("Should return ineligible when total claims exceed threshold")
    void getPolicy_ineligibleDueToClaimAmount() {
        when(policyRepository.findByPolicyNumber("POL1003")).thenReturn(Optional.of(activePolicyHighClaims));
        when(policyRepository.findClaimsByPolicyNumber("POL1003")).thenReturn(List.of(
                Claim.builder().policyNumber("POL1003").claimAmount(new BigDecimal("4000")).build(),
                Claim.builder().policyNumber("POL1003").claimAmount(new BigDecimal("2500")).build()));

        PolicyResponse response = policyService.getPolicy("POL1003");

        assertThat(response.getPolicyNumber()).isEqualTo("POL1003");
        assertThat(response.getStatus()).isEqualTo("ACTIVE");
        assertThat(response.getTotalClaimAmount()).isEqualByComparingTo(new BigDecimal("6500"));
        assertThat(response.isRenewalEligible()).isFalse();
    }

    @Test
    @DisplayName("Should return ineligible when policy status is not ACTIVE")
    void getPolicy_ineligibleDueToStatus() {
        when(policyRepository.findByPolicyNumber("POL1002")).thenReturn(Optional.of(lapsedPolicy));
        when(policyRepository.findClaimsByPolicyNumber("POL1002")).thenReturn(List.of(
                Claim.builder().policyNumber("POL1002").claimAmount(new BigDecimal("200")).build()));

        PolicyResponse response = policyService.getPolicy("POL1002");

        assertThat(response.getPolicyNumber()).isEqualTo("POL1002");
        assertThat(response.getStatus()).isEqualTo("LAPSED");
        assertThat(response.getTotalClaimAmount()).isEqualByComparingTo(new BigDecimal("200"));
        assertThat(response.isRenewalEligible()).isFalse();
    }

    @Test
    @DisplayName("Should throw PolicyNotFoundException when policy does not exist")
    void getPolicy_policyNotFound() {
        when(policyRepository.findByPolicyNumber("POL9999")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> policyService.getPolicy("POL9999"))
                .isInstanceOf(PolicyNotFoundException.class)
                .hasMessage("Policy not found");
    }

    @Test
    @DisplayName("Should throw InvalidPolicyNumberException for invalid format")
    void getPolicy_invalidPolicyNumber() {
        assertThatThrownBy(() -> policyService.getPolicy("INVALID"))
                .isInstanceOf(InvalidPolicyNumberException.class)
                .hasMessage("Invalid policy number");
    }

    @Test
    @DisplayName("Should throw InvalidPolicyNumberException for null policy number")
    void getPolicy_nullPolicyNumber() {
        assertThatThrownBy(() -> policyService.getPolicy(null))
                .isInstanceOf(InvalidPolicyNumberException.class)
                .hasMessage("Invalid policy number");
    }

    @Test
    @DisplayName("Should throw InvalidPolicyNumberException for policy number with wrong digit count")
    void getPolicy_wrongDigitCount() {
        assertThatThrownBy(() -> policyService.getPolicy("POL12345"))
                .isInstanceOf(InvalidPolicyNumberException.class)
                .hasMessage("Invalid policy number");
    }

    @Test
    @DisplayName("Should return eligible when policy has no claims")
    void getPolicy_noClaims() {
        Policy policyNoClaims = Policy.builder()
                .policyNumber("POL5000")
                .customerName("Alice Test")
                .status("ACTIVE")
                .build();

        when(policyRepository.findByPolicyNumber("POL5000")).thenReturn(Optional.of(policyNoClaims));
        when(policyRepository.findClaimsByPolicyNumber("POL5000")).thenReturn(Collections.emptyList());

        PolicyResponse response = policyService.getPolicy("POL5000");

        assertThat(response.getTotalClaimAmount()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(response.isRenewalEligible()).isTrue();
    }

    @Test
    @DisplayName("Should return all policies with renewal eligibility")
    void getAllPolicies() {
        when(policyRepository.findAll()).thenReturn(List.of(activePolicy, lapsedPolicy));
        when(policyRepository.findClaimsByPolicyNumber("POL1001")).thenReturn(List.of(
                Claim.builder().policyNumber("POL1001").claimAmount(new BigDecimal("1000")).build()));
        when(policyRepository.findClaimsByPolicyNumber("POL1002")).thenReturn(List.of(
                Claim.builder().policyNumber("POL1002").claimAmount(new BigDecimal("200")).build()));

        List<PolicyResponse> responses = policyService.getAllPolicies();

        assertThat(responses).hasSize(2);
        assertThat(responses.get(0).isRenewalEligible()).isTrue();
        assertThat(responses.get(1).isRenewalEligible()).isFalse();
    }
}
