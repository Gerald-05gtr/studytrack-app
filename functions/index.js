const { onDocumentWritten } =
    require("firebase-functions/v2/firestore");

const { initializeApp } =
    require("firebase-admin/app");

const { getFirestore, FieldValue } =
    require("firebase-admin/firestore");

const logger = require("firebase-functions/logger");

initializeApp();

const db = getFirestore();
const DAILY_LIMIT = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

const normalize = title =>
    String(title || "").trim().toLowerCase();

exports.validateTask = onDocumentWritten(
    "tasks/{taskId}",
    async event => {

        const after = event.data?.after;

        if (!after?.exists) return;
        if (after.data().status !== "pending") return;

        const ownerId = after.data().ownerId;

        const decisions = await db.runTransaction(
            async transaction => {

                const lock = db.collection(
                    "validationLocks"
                ).doc(ownerId);

                await transaction.get(lock);

                const tasks = await transaction.get(
                    db.collection("tasks")
                      .where("ownerId", "==", ownerId)
                );

                const records = tasks.docs.map(doc => ({
                    id: doc.id,
                    ref: doc.ref,
                    ...doc.data()
                }));

                const confirmed = records.filter(
                    task => task.status === "confirmed"
                );

                const pending = records.filter(
                    task => task.status === "pending"
                ).sort((a, b) => {
                    const difference =
                        a.createdAt.toMillis() -
                        b.createdAt.toMillis();

                    return difference ||
                        a.id.localeCompare(b.id);
                });

                if (pending.length === 0) return [];

                const results = [];

                for (const task of pending) {

                    const created =
                        task.createdAt.toMillis();

                    const duplicate = confirmed.some(
                        other =>
                            other.id !== task.id &&
                            normalize(other.title) ===
                                normalize(task.title) &&
                            Math.abs(
                                other.createdAt.toMillis() -
                                created
                            ) < DAY_MS
                    );

                    const day =
                        Math.floor(created / DAY_MS);

                    const dailyCount = confirmed.filter(
                        other =>
                            other.id !== task.id &&
                            Math.floor(
                                other.createdAt.toMillis() /
                                DAY_MS
                            ) === day
                    ).length;

                    let reason = "";

                    if (duplicate) {
                        reason =
                            "A task with this title already exists within 24 hours.";
                    } else if (dailyCount >= DAILY_LIMIT) {
                        reason =
                            "Daily limit of 10 tasks reached.";
                    }

                    const status = reason
                        ? "rejected"
                        : "confirmed";

                    transaction.update(task.ref, {
                        status: status,
                        rejectReason: reason,
                        updatedAt:
                            FieldValue.serverTimestamp()
                    });

                    if (status === "confirmed") {
                        confirmed.push(task);
                    }

                    results.push({
                        taskId: task.id,
                        status: status,
                        reason: reason
                    });
                }

                transaction.set(lock, {
                    updatedAt:
                        FieldValue.serverTimestamp()
                });

                return results;
            }
        );

        for (const decision of decisions) {
            logger.info("StudyTrack task decision",
                decision);
        }
    }
);