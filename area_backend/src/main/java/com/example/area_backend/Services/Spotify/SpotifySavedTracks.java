package com.example.area_backend.Services.Spotify;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

final class SpotifySavedTracks {

    private static final HttpClient CLIENT = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(10))
        .build();

    private SpotifySavedTracks() {}

    static List<String> recentIds(String accessToken, int limit)
    {
        HttpRequest request = HttpRequest.newBuilder(URI.create("https://api.spotify.com/v1/me/tracks?limit=" + limit))
            .header("Authorization", "Bearer " + accessToken)
            .timeout(Duration.ofSeconds(15))
            .GET()
            .build();
        try {
            HttpResponse<String> response = CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                System.err.println("Spotify GET /me/tracks -> " + response.statusCode() + ": " + response.body());
                return (null);
            }
            JSONArray items = new JSONObject(response.body()).optJSONArray("items");
            List<String> ids = new ArrayList<>();
            for (int i = 0; items != null && i < items.length(); i++) {
                JSONObject track = items.getJSONObject(i).optJSONObject("track");
                if (track != null && !track.isNull("id")) {
                    ids.add(track.getString("id"));
                }
            }
            return (ids);
        } catch (IOException | JSONException e) {
            System.err.println("Erreur dans spotify: " + e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return (null);
    }
}
