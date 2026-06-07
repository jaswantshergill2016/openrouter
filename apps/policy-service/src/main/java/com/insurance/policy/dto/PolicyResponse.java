package com.insurance.policy.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PolicyResponse {

    private String policyNumber;
    private String customerName;
    private String status;
    private BigDecimal totalClaimAmount;
    private boolean renewalEligible;
}
