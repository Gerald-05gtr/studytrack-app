process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";

const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp({
    projectId: "demo-studytrack-lab3"
});

const auth = getAuth();
const db = getFirestore();

async function seed() {
    const categories = [
        ["assignment", "Assignment", 1],
        ["exam", "Exam Preparation", 2],
        ["group_project", "Group Project", 3]
    ];

    for (const [id, name, sortOrder] of categories) {
        await db.collection("categories").doc(id).set({
            name,
            sortOrder,
            description: name
        });

        console.log("Category ready:", name);
    }

    const users = [
        {
            uid: "student-a",
            email: "student.a@example.com",
            password: "StudyTrack123!",
            displayName: "Student A"
        },
        {
            uid: "student-b",
            email: "student.b@example.com",
            password: "StudyTrack123!",
            displayName: "Student B"
        }
    ];

    for (const user of users) {
        try {
            await auth.getUser(user.uid);
            console.log("User already exists:", user.email);
        } catch (error) {
            if (error.code !== "auth/user-not-found") {
                throw error;
            }

            await auth.createUser(user);
            console.log("User created:", user.email);
        }
    }

    console.log("SEED COMPLETED SUCCESSFULLY");
}

seed().catch(error => {
    console.error(error);
    process.exitCode = 1;
});