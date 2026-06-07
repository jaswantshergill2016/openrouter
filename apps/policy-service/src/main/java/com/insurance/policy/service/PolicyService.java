package com.insurance.policy.service;

import java.util.List;

import com.insurance.policy.dto.PolicyResponse;

public interface PolicyService {

    PolicyResponse getPolicy(String policyNumber);

    List<PolicyResponse> getAllPolicies();
}
