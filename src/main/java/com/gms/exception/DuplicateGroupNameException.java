package com.gms.exception;

public class DuplicateGroupNameException extends RuntimeException {
    public DuplicateGroupNameException(String groupName) {
        super("Group name already exists: '" + groupName + "'. Please choose a unique group name.");
    }
}
