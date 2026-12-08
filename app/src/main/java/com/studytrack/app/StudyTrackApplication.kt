package com.studytrack.app

import android.app.Application
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore

class StudyTrackApplication : Application() {

    override fun onCreate() {
        super.onCreate()

        if (BuildConfig.DEBUG) {
            FirebaseAuth.getInstance()
                .useEmulator("127.0.0.1", 9099)

            FirebaseFirestore.getInstance()
                .useEmulator("127.0.0.1", 8080)
        }
    }
}