// com/rahul/fyrechat/dto/UserDtos.java
package com.rahul.fyrechat.dto;

public class UserDtos {
    public record MeResponse(Long id, String username, String email) {}
    public record UserMini(Long id, String username, String email) {}
}