package com.gms.exception;

public class GroupLinkedToChainException extends RuntimeException {
    public GroupLinkedToChainException(String groupName) {
        super("Cannot delete group '" + groupName
                + "' because it is linked to a chain. Please unlink it before deleting.");
    }
}
