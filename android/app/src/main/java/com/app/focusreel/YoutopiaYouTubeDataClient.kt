package com.app.focusreel

import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

data class YoutopiaVideoPreview(val id: String, val title: String, val thumbnailUrl: String, val durationIso8601: String?)
data class YoutopiaPlaylistPreview(val id: String, val title: String, val thumbnailUrl: String, val itemCount: Int)

/**
 * Direct, on-device YouTube Data API client. Call only from explicit manual actions
 * (playlist selection, Search, Digest refresh, or Add by Link) and only with the
 * short-lived token returned by YoutopiaFirebaseGateway.requestYoutubeReadonly().
 */
class YoutopiaYouTubeDataClient {
    fun fetchVideo(accessToken: String, videoId: String): YoutopiaVideoPreview {
        val json = request(accessToken, "videos?part=snippet,contentDetails&id=${encoded(videoId)}")
        val item = json.getJSONArray("items").getJSONObject(0)
        val snippet = item.getJSONObject("snippet")
        return YoutopiaVideoPreview(
            id = item.getString("id"),
            title = snippet.getString("title"),
            thumbnailUrl = bestThumbnail(snippet),
            durationIso8601 = item.getJSONObject("contentDetails").optString("duration", null),
        )
    }

    fun fetchPlaylist(accessToken: String, playlistId: String): YoutopiaPlaylistPreview {
        val json = request(accessToken, "playlists?part=snippet,contentDetails&id=${encoded(playlistId)}")
        val item = json.getJSONArray("items").getJSONObject(0)
        val snippet = item.getJSONObject("snippet")
        return YoutopiaPlaylistPreview(
            id = item.getString("id"),
            title = snippet.getString("title"),
            thumbnailUrl = bestThumbnail(snippet),
            itemCount = item.getJSONObject("contentDetails").optInt("itemCount", 0),
        )
    }

    private fun request(accessToken: String, pathAndQuery: String): JSONObject {
        val connection = (URL("https://www.googleapis.com/youtube/v3/$pathAndQuery").openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            setRequestProperty("Authorization", "Bearer $accessToken")
            setRequestProperty("Accept", "application/json")
            connectTimeout = 15_000
            readTimeout = 15_000
        }
        val body = (if (connection.responseCode in 200..299) connection.inputStream else connection.errorStream)
            .bufferedReader().use { it.readText() }
        if (connection.responseCode !in 200..299) throw IllegalStateException("YouTube Data API ${connection.responseCode}: $body")
        return JSONObject(body)
    }

    private fun bestThumbnail(snippet: JSONObject): String {
        val thumbnails = snippet.getJSONObject("thumbnails")
        return listOf("maxres", "standard", "high", "medium", "default")
            .firstNotNullOfOrNull { key -> thumbnails.optJSONObject(key)?.optString("url")?.takeIf { it.isNotBlank() } }
            ?: ""
    }

    private fun encoded(value: String): String = URLEncoder.encode(value, Charsets.UTF_8.name())
}
