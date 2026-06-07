package com.insurance.policy.controller;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import com.insurance.policy.dto.PolicyResponse;
import com.insurance.policy.exception.InvalidPolicyNumberException;
import com.insurance.policy.exception.PolicyNotFoundException;
import com.insurance.policy.service.PolicyService;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PolicyController.class)
class PolicyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PolicyService policyService;

    @Test
    @DisplayName("GET /api/policies/{policyNumber} - eligible policy returns 200")
    void getPolicy_eligible() throws Exception {
        PolicyResponse response = PolicyResponse.builder()
                .policyNumber("POL1001")
                .customerName("John Smith")
                .status("ACTIVE")
                .totalClaimAmount(new BigDecimal("2500"))
                .renewalEligible(true)
                .build();

        when(policyService.getPolicy("POL1001")).thenReturn(response);

        mockMvc.perform(get("/api/policies/POL1001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.policyNumber").value("POL1001"))
                .andExpect(jsonPath("$.customerName").value("John Smith"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.totalClaimAmount").value(2500))
                .andExpect(jsonPath("$.renewalEligible").value(true));
    }

    @Test
    @DisplayName("GET /api/policies/{policyNumber} - ineligible due to claims returns 200")
    void getPolicy_ineligibleClaims() throws Exception {
        PolicyResponse response = PolicyResponse.builder()
                .policyNumber("POL1003")
                .customerName("Bob Wilson")
                .status("ACTIVE")
                .totalClaimAmount(new BigDecimal("6500"))
                .renewalEligible(false)
                .build();

        when(policyService.getPolicy("POL1003")).thenReturn(response);

        mockMvc.perform(get("/api/policies/POL1003"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.renewalEligible").value(false))
                .andExpect(jsonPath("$.totalClaimAmount").value(6500));
    }

    @Test
    @DisplayName("GET /api/policies/{policyNumber} - ineligible due to status returns 200")
    void getPolicy_ineligibleStatus() throws Exception {
        PolicyResponse response = PolicyResponse.builder()
                .policyNumber("POL1002")
                .customerName("Jane Doe")
                .status("LAPSED")
                .totalClaimAmount(new BigDecimal("200"))
                .renewalEligible(false)
                .build();

        when(policyService.getPolicy("POL1002")).thenReturn(response);

        mockMvc.perform(get("/api/policies/POL1002"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("LAPSED"))
                .andExpect(jsonPath("$.renewalEligible").value(false));
    }

    @Test
    @DisplayName("GET /api/policies/{policyNumber} - not found returns 404")
    void getPolicy_notFound() throws Exception {
        when(policyService.getPolicy("POL9999")).thenThrow(new PolicyNotFoundException("POL9999"));

        mockMvc.perform(get("/api/policies/POL9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Policy not found"));
    }

    @Test
    @DisplayName("GET /api/policies/{policyNumber} - invalid format returns 400")
    void getPolicy_invalidFormat() throws Exception {
        when(policyService.getPolicy("INVALID")).thenThrow(new InvalidPolicyNumberException("INVALID"));

        mockMvc.perform(get("/api/policies/INVALID"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid policy number"));
    }

    @Test
    @DisplayName("GET /api/policies - returns all policies")
    void getAllPolicies() throws Exception {
        List<PolicyResponse> responses = List.of(
                PolicyResponse.builder()
                        .policyNumber("POL1001")
                        .customerName("John Smith")
                        .status("ACTIVE")
                        .totalClaimAmount(new BigDecimal("2500"))
                        .renewalEligible(true)
                        .build(),
                PolicyResponse.builder()
                        .policyNumber("POL1002")
                        .customerName("Jane Doe")
                        .status("LAPSED")
                        .totalClaimAmount(new BigDecimal("200"))
                        .renewalEligible(false)
                        .build());

        when(policyService.getAllPolicies()).thenReturn(responses);

        mockMvc.perform(get("/api/policies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].policyNumber").value("POL1001"))
                .andExpect(jsonPath("$[0].renewalEligible").value(true))
                .andExpect(jsonPath("$[1].policyNumber").value("POL1002"))
                .andExpect(jsonPath("$[1].renewalEligible").value(false));
    }
}
