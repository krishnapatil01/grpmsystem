package com.gms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroupRequestDTO {

    @NotBlank(message = "Group name cannot be empty")
    @Size(min = 2, max = 255, message = "Group name must be between 2 and 255 characters")
    private String groupName;
}
