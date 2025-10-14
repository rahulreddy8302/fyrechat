package com.rahul.fyrechat.security.stomp;

import com.rahul.fyrechat.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class JwtChannelInterceptor implements ChannelInterceptor {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        var accessor = StompHeaderAccessor.wrap(message);

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            // Try "Authorization: Bearer <token>" header
            String auth = accessor.getFirstNativeHeader("Authorization");
            if (auth == null || !auth.startsWith("Bearer ")) {
                // allow also "access-token" if you prefer custom header name
                auth = accessor.getFirstNativeHeader("access-token");
            }

            if (auth != null) {
                String token = auth.replace("Bearer ", "").trim();
                try {
                    String username = jwtService.extractUsername(token);
                    UserDetails details = userDetailsService.loadUserByUsername(username);
                    if (jwtService.isValid(token, details.getUsername())) {
                        var authentication = new UsernamePasswordAuthenticationToken(
                                details, null, details.getAuthorities());
                        accessor.setUser(authentication);
                    }
                } catch (Exception ignored) { /* invalid token -> connect proceeds unauthenticated */ }
            }
        }
        return message;
    }
}