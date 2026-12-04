package com.example.area_backend.Auth;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

public final class OAuthReturn
{
    public static final String CLIENT_HEADER = "X-Client";
    private static final String MOBILE_PREFIX = "mobile~";
    private static final String APP_URL = "area://services";

    private OAuthReturn()
    {
    }

    public static boolean fromMobile(String clientHeader)
    {
        return "mobile".equalsIgnoreCase(clientHeader);
    }

    public static String wrapState(String state, boolean mobile)
    {
        return mobile ? MOBILE_PREFIX + state : state;
    }

    public static boolean isMobile(String state)
    {
        return state != null && state.startsWith(MOBILE_PREFIX);
    }

    public static String unwrapState(String state)
    {
        return isMobile(state) ? state.substring(MOBILE_PREFIX.length()) : state;
    }

    public static ResponseEntity<String> done(String state)
    {
        if (!isMobile(state)) {
            return ResponseEntity.ok("You can close this window");
        }
        String page = "<!DOCTYPE html><html><head><meta charset=\"utf-8\">"
            + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
            + "<title>AREA</title></head><body style=\"font-family:sans-serif;text-align:center;padding:40px\">"
            + "<p>Compte connecté.</p>"
            + "<p><a href=\"" + APP_URL + "\">Retourner dans AREA</a></p>"
            + "<script>window.location.href = \"" + APP_URL + "\";</script>"
            + "</body></html>";
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).body(page);
    }
}
