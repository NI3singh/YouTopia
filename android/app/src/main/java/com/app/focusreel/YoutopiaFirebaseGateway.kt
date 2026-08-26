package com.app.focusreel

import androidx.activity.ComponentActivity
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.Scope
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential.Companion.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions

/**
 * Native Firebase boundary for Youtopia. It intentionally keeps identity, YouTube
 * authorization, and Firestore persistence separate. A React Native bridge may call
 * this gateway after the real Firebase configuration file and Web OAuth client ID are supplied.
 */
class YoutopiaFirebaseGateway(
    private val activity: ComponentActivity,
    private val onYoutubeToken: (Result<String>) -> Unit,
    private val onSignedIn: (Result<String>) -> Unit,
) {
    private val auth = FirebaseAuth.getInstance()
    private val firestore = FirebaseFirestore.getInstance()
    private val credentialManager = CredentialManager.create(activity)

    private val authorizationLauncher = activity.registerForActivityResult(
        ActivityResultContracts.StartIntentSenderForResult(),
    ) { result ->
        try {
            val authorizationResult = Identity.getAuthorizationClient(activity)
                .getAuthorizationResultFromIntent(result.data)
            val token = authorizationResult.accessToken
            if (token.isNullOrBlank()) onYoutubeToken(Result.failure(IllegalStateException("No YouTube access token was returned")))
            else onYoutubeToken(Result.success(token))
        } catch (exception: Exception) {
            onYoutubeToken(Result.failure(exception))
        }
    }

    suspend fun signInWithFirebaseWebClientId(webClientId: String) {
        require(webClientId.endsWith(".apps.googleusercontent.com")) {
            "Youtopia requires the Firebase Web OAuth client ID, not an Android client ID."
        }
        try {
            val googleIdOption = GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(webClientId)
                .build()
            val request = GetCredentialRequest.Builder().addCredentialOption(googleIdOption).build()
            val credential = credentialManager.getCredential(activity, request).credential
            if (credential !is CustomCredential || credential.type != TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
                onSignedIn(Result.failure(IllegalStateException("Google ID credential was not returned")))
                return
            }
            val token = GoogleIdTokenCredential.createFrom(credential.data).idToken
            auth.signInWithCredential(GoogleAuthProvider.getCredential(token, null))
                .addOnSuccessListener { result ->
                    val uid = result.user?.uid ?: return@addOnSuccessListener onSignedIn(Result.failure(IllegalStateException("Firebase user missing after sign-in")))
                    onSignedIn(Result.success(uid))
                    requestYoutubeReadonly()
                }
                .addOnFailureListener { onSignedIn(Result.failure(it)) }
        } catch (exception: Exception) {
            onSignedIn(Result.failure(exception))
        }
    }

    fun requestYoutubeReadonly() {
        val request = AuthorizationRequest.builder()
            .setRequestedScopes(listOf(Scope("https://www.googleapis.com/auth/youtube.readonly")))
            .build()
        Identity.getAuthorizationClient(activity).authorize(request)
            .addOnSuccessListener { authorizationResult ->
                if (authorizationResult.hasResolution()) {
                    val pendingIntent = authorizationResult.pendingIntent
                    authorizationLauncher.launch(IntentSenderRequest.Builder(pendingIntent.intentSender).build())
                } else {
                    val token = authorizationResult.accessToken
                    if (token.isNullOrBlank()) onYoutubeToken(Result.failure(IllegalStateException("No cached YouTube access token")))
                    else onYoutubeToken(Result.success(token))
                }
            }
            .addOnFailureListener { onYoutubeToken(Result.failure(it)) }
    }

    fun writeState(uid: String, state: Map<String, Any>, onComplete: (Result<Unit>) -> Unit) {
        firestore.collection("users").document(uid).collection("state").document("snapshot")
            .set(state, SetOptions.merge())
            .addOnSuccessListener { onComplete(Result.success(Unit)) }
            .addOnFailureListener { onComplete(Result.failure(it)) }
    }

    fun readState(uid: String, onComplete: (Result<Map<String, Any>?>) -> Unit) {
        firestore.collection("users").document(uid).collection("state").document("snapshot")
            .get()
            .addOnSuccessListener { onComplete(Result.success(it.data)) }
            .addOnFailureListener { onComplete(Result.failure(it)) }
    }
}
