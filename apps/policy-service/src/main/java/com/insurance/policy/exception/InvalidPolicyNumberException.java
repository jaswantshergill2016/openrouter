package com.insurance.policy.exception;

public class InvalidPolicyNumberException extends RuntimeException {

    public InvalidPolicyNumberException(String policyNumber) {
        super("Invalid policy number");
    }
}
